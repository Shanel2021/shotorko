import {
  buildDoctorPanel,
  buildSampleData,
  DEMO_DOCTOR_CREDENTIALS,
  SAMPLE_DOCTOR,
  SAMPLE_FAMILY_CONTACT,
} from './sample-data'
import { ServiceError, type ShotorkoService } from './service'
import type { CheckIn, DoctorAccount, DoctorNote, DoctorPatientRecord, Patient, ReferralConfirmation } from './types'
import { readStored, writeStored } from '../lib/storage'

interface MockStore {
  patient: Patient | null
  checkIns: CheckIn[]
  doctor: DoctorAccount | null
  referrals: ReferralConfirmation[]
  notes: DoctorNote[]
}

const STORE_KEY = 'shotorko.mock.v3'
const LATENCY_MS = { min: 300, max: 800 }

let memoryStore: MockStore | null = null

function freshStore(): MockStore {
  return { ...buildSampleData(new Date()), doctor: null, referrals: [], notes: [] }
}

function loadStore(): MockStore {
  if (memoryStore) return memoryStore
  const saved = readStored(STORE_KEY)
  if (saved) {
    try {
      memoryStore = { ...freshStore(), ...(JSON.parse(saved) as Partial<MockStore>) }
      return memoryStore
    } catch {
      // A corrupted store is replaced with fresh sample data below.
    }
  }
  memoryStore = freshStore()
  writeStored(STORE_KEY, JSON.stringify(memoryStore))
  return memoryStore
}

function persist(store: MockStore): void {
  memoryStore = store
  writeStored(STORE_KEY, JSON.stringify(store))
}

function failureRequested(): boolean {
  return new URLSearchParams(window.location.search).get('fail') === '1'
}

async function respond<T>(produce: () => T): Promise<T> {
  const delay = LATENCY_MS.min + Math.random() * (LATENCY_MS.max - LATENCY_MS.min)
  await new Promise((resolve) => setTimeout(resolve, delay))
  if (failureRequested()) throw new ServiceError('The mock service was asked to fail')
  return produce()
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function requireDoctor(store: MockStore): DoctorAccount {
  if (store.doctor === null) throw new ServiceError('No doctor is signed in', 'invalidCredentials')
  return store.doctor
}

function doctorRecords(store: MockStore): DoctorPatientRecord[] {
  const panel = buildDoctorPanel(new Date()).map((entry) => ({
    patient: entry.patient,
    area: entry.area,
    caregiverPhone: entry.caregiverPhone,
    checkIns: entry.checkIns,
  }))
  const family = store.patient
    ? [
        {
          patient: store.patient,
          area: store.patient.isSample ? SAMPLE_FAMILY_CONTACT.area : null,
          caregiverPhone: store.patient.isSample ? SAMPLE_FAMILY_CONTACT.caregiverPhone : null,
          checkIns: store.checkIns,
        },
      ]
    : []
  return [...family, ...panel].map((entry) => ({
    ...entry,
    referral: store.referrals.find((referral) => referral.patientId === entry.patient.id) ?? null,
    notes: store.notes.filter((note) => note.patientId === entry.patient.id),
  }))
}

export const mockService: ShotorkoService = {
  getPatient: () => respond(() => loadStore().patient),

  savePatient: (details) =>
    respond(() => {
      const store = loadStore()
      const replacingSample = store.patient?.isSample === true
      const patient: Patient = {
        ...details,
        id: replacingSample || store.patient === null ? createId('patient') : store.patient.id,
        isSample: false,
      }
      persist({ ...store, patient, checkIns: replacingSample ? [] : store.checkIns })
      return patient
    }),

  loadSamplePatient: () =>
    respond(() => {
      const store = loadStore()
      const sample = buildSampleData(new Date())
      persist({ ...store, ...sample, referrals: [], notes: [] })
      return sample.patient
    }),

  listCheckIns: () => respond(() => [...loadStore().checkIns]),

  saveCheckIn: (newCheckIn) =>
    respond(() => {
      const store = loadStore()
      const checkIn: CheckIn = { ...newCheckIn, id: createId('check-in'), recordedAt: new Date().toISOString() }
      persist({ ...store, checkIns: [...store.checkIns, checkIn] })
      return checkIn
    }),

  listNotesForFamily: () =>
    respond(() => {
      const store = loadStore()
      return store.notes.filter((note) => note.patientId === store.patient?.id)
    }),

  getDoctorAccount: () => respond(() => loadStore().doctor),

  signInDoctor: (email, password) =>
    respond(() => {
      const matches =
        email.trim().toLowerCase() === DEMO_DOCTOR_CREDENTIALS.email && password === DEMO_DOCTOR_CREDENTIALS.password
      if (!matches) throw new ServiceError('Email or password is incorrect', 'invalidCredentials')
      persist({ ...loadStore(), doctor: SAMPLE_DOCTOR })
      return SAMPLE_DOCTOR
    }),

  signOutDoctor: () =>
    respond(() => {
      persist({ ...loadStore(), doctor: null })
    }),

  listDoctorPatients: () =>
    respond(() => {
      const store = loadStore()
      requireDoctor(store)
      return doctorRecords(store)
    }),

  getDoctorPatient: (patientId) =>
    respond(() => {
      const store = loadStore()
      requireDoctor(store)
      return doctorRecords(store).find((record) => record.patient.id === patientId) ?? null
    }),

  confirmReferral: (patientId) =>
    respond(() => {
      const store = loadStore()
      requireDoctor(store)
      const referral: ReferralConfirmation = { patientId, confirmedAt: new Date().toISOString() }
      persist({ ...store, referrals: [...store.referrals.filter((item) => item.patientId !== patientId), referral] })
      return referral
    }),

  addDoctorNote: (patientId, text) =>
    respond(() => {
      const store = loadStore()
      const doctor = requireDoctor(store)
      const note: DoctorNote = {
        id: createId('note'),
        patientId,
        doctorName: doctor.name,
        text: text.trim(),
        writtenAt: new Date().toISOString(),
      }
      persist({ ...store, notes: [...store.notes, note] })
      return note
    }),
}
