import type {
  CheckIn,
  DoctorAccount,
  DoctorNote,
  DoctorPatientRecord,
  NewCheckIn,
  Patient,
  PatientDetails,
  ReferralConfirmation,
} from './types'

export class ServiceError extends Error {
  constructor(
    message: string,
    readonly reason: 'unavailable' | 'invalidCredentials' = 'unavailable',
  ) {
    super(message)
    this.name = 'ServiceError'
  }
}

export interface ShotorkoService {
  getPatient(): Promise<Patient | null>
  savePatient(details: PatientDetails): Promise<Patient>
  loadSamplePatient(): Promise<Patient>
  listCheckIns(): Promise<CheckIn[]>
  saveCheckIn(checkIn: NewCheckIn): Promise<CheckIn>
  listNotesForFamily(): Promise<DoctorNote[]>
  getDoctorAccount(): Promise<DoctorAccount | null>
  signInDoctor(email: string, password: string): Promise<DoctorAccount>
  signOutDoctor(): Promise<void>
  listDoctorPatients(): Promise<DoctorPatientRecord[]>
  getDoctorPatient(patientId: string): Promise<DoctorPatientRecord | null>
  confirmReferral(patientId: string): Promise<ReferralConfirmation>
  addDoctorNote(patientId: string, text: string): Promise<DoctorNote>
}
