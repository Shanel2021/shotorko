import { addHours, format, startOfDay, subDays, subHours } from 'date-fns'
import { fahrenheitToCelsius } from '../lib/units'
import type { CheckIn, DoctorAccount, Patient, WarningSign } from './types'

interface SampleReading {
  day: number
  hour: number
  temperatureF: number
  fluidIntakeGlasses: number
  plateletPerMicrolitre?: number
  hematocritPercent?: number
  symptoms: CheckIn['symptoms']
}

const FAMILY_READINGS: SampleReading[] = [
  { day: 1, hour: 20, temperatureF: 103.1, fluidIntakeGlasses: 6, symptoms: ['headache', 'bodyPain'] },
  { day: 2, hour: 9, temperatureF: 102.6, fluidIntakeGlasses: 8, symptoms: ['headache', 'bodyPain'] },
  { day: 3, hour: 9, temperatureF: 101.4, fluidIntakeGlasses: 8, plateletPerMicrolitre: 128000, hematocritPercent: 41, symptoms: ['bodyPain'] },
  { day: 3, hour: 21, temperatureF: 100.5, fluidIntakeGlasses: 9, symptoms: ['bodyPain', 'nausea'] },
  { day: 4, hour: 9, temperatureF: 99.3, fluidIntakeGlasses: 7, symptoms: ['rash'] },
]

export const SAMPLE_FAMILY_CONTACT = { area: 'Mirpur', caregiverPhone: '01000000101' } as const

export const DEMO_DOCTOR_CREDENTIALS = { email: 'doctor@shotorko.demo', password: 'demo1234' } as const

export const SAMPLE_DOCTOR: DoctorAccount = {
  id: 'sample-doctor',
  name: 'Dr. Farhana Islam',
  hospital: 'Mirpur General Hospital (sample)',
  email: DEMO_DOCTOR_CREDENTIALS.email,
}

export const SAMPLE_VOICE_ANSWER: { transcript: string; temperatureF: number; warningSigns: WarningSign[] } = {
  transcript: 'জ্বর এখন ৯৯.৫, কমে গেছে। কিন্তু পেটে খুব ব্যথা, আর বারবার বমি হচ্ছে, পানিও রাখতে পারছে না।',
  temperatureF: 99.5,
  warningSigns: ['severeAbdominalPain', 'persistentVomiting'],
}

function readingsToCheckIns(prefix: string, feverStart: Date, readings: SampleReading[], urine: CheckIn['urineOutput'][] = []): CheckIn[] {
  return readings.map((reading, index): CheckIn => ({
    id: `${prefix}-${index + 1}`,
    recordedAt: addHours(feverStart, (reading.day - 1) * 24 + reading.hour).toISOString(),
    temperatureC: fahrenheitToCelsius(reading.temperatureF),
    warningSigns: [],
    symptoms: reading.symptoms,
    fluidIntakeGlasses: reading.fluidIntakeGlasses,
    urineOutput: urine[index] ?? 'normal',
    plateletPerMicrolitre: reading.plateletPerMicrolitre ?? null,
    hematocritPercent: reading.hematocritPercent ?? null,
  }))
}

export function buildSampleData(now: Date): { patient: Patient; checkIns: CheckIn[] } {
  const feverStart = startOfDay(subDays(now, 4))
  const patient: Patient = {
    id: 'sample-patient',
    name: 'Rahim Uddin',
    ageGroup: 'adult',
    feverStartDate: format(feverStart, 'yyyy-MM-dd'),
    knownConditions: [],
    isSample: true,
  }
  return { patient, checkIns: readingsToCheckIns('sample-check-in', feverStart, FAMILY_READINGS) }
}

export interface PanelPatient {
  patient: Patient
  area: string
  caregiverPhone: string
  checkIns: CheckIn[]
}

function recentReading(now: Date, hoursAgo: number, overrides: Partial<CheckIn>, id: string): CheckIn {
  return {
    id,
    recordedAt: subHours(now, hoursAgo).toISOString(),
    temperatureC: fahrenheitToCelsius(99.8),
    warningSigns: [],
    symptoms: [],
    fluidIntakeGlasses: 8,
    urineOutput: 'normal',
    plateletPerMicrolitre: null,
    hematocritPercent: null,
    ...overrides,
  }
}

function panelPatient(
  now: Date,
  id: string,
  name: string,
  details: Pick<Patient, 'ageGroup' | 'knownConditions'> & { illnessDay: number; area: string; phoneSuffix: string },
  checkIns: (now: Date) => CheckIn[],
): PanelPatient {
  const feverStart = startOfDay(subDays(now, details.illnessDay - 1))
  return {
    patient: {
      id,
      name,
      ageGroup: details.ageGroup,
      knownConditions: details.knownConditions,
      feverStartDate: format(feverStart, 'yyyy-MM-dd'),
      isSample: true,
    },
    area: details.area,
    caregiverPhone: `01000000${details.phoneSuffix}`,
    checkIns: checkIns(now),
  }
}

export function buildDoctorPanel(now: Date): PanelPatient[] {
  return [
    panelPatient(now, 'panel-mitu', 'Mitu Rani Das', { ageGroup: 'youngAdult', knownConditions: ['pregnancy'], illnessDay: 5, area: 'Mohammadpur', phoneSuffix: '202' }, (at) => [
      recentReading(at, 26, { plateletPerMicrolitre: 120000, hematocritPercent: 38, temperatureC: fahrenheitToCelsius(100.9) }, 'mitu-1'),
      recentReading(at, 3, { plateletPerMicrolitre: 70000, hematocritPercent: 44, temperatureC: fahrenheitToCelsius(99.1) }, 'mitu-2'),
    ]),
    panelPatient(now, 'panel-abdul', 'Abdul Karim', { ageGroup: 'older', knownConditions: ['diabetes', 'highBloodPressure'], illnessDay: 4, area: 'Jatrabari', phoneSuffix: '303' }, (at) => [
      recentReading(at, 20, { temperatureC: fahrenheitToCelsius(101.2) }, 'abdul-1'),
      recentReading(at, 2, { temperatureC: fahrenheitToCelsius(99.6), urineOutput: 'reduced', fluidIntakeGlasses: 4 }, 'abdul-2'),
    ]),
    panelPatient(now, 'panel-nusrat', 'Nusrat Jahan', { ageGroup: 'youngAdult', knownConditions: [], illnessDay: 6, area: 'Dhanmondi', phoneSuffix: '404' }, (at) => [
      recentReading(at, 28, { plateletPerMicrolitre: 150000, hematocritPercent: 40 }, 'nusrat-1'),
      recentReading(at, 5, { plateletPerMicrolitre: 98000, hematocritPercent: 39 }, 'nusrat-2'),
    ]),
    panelPatient(now, 'panel-tanvir', 'Tanvir Ahmed', { ageGroup: 'youngAdult', knownConditions: [], illnessDay: 2, area: 'Badda', phoneSuffix: '505' }, (at) => [
      recentReading(at, 6, { temperatureC: fahrenheitToCelsius(102.4), symptoms: ['headache', 'bodyPain'] }, 'tanvir-1'),
    ]),
    panelPatient(now, 'panel-sumaiya', 'Sumaiya Akter', { ageGroup: 'child', knownConditions: [], illnessDay: 9, area: 'Uttara', phoneSuffix: '606' }, (at) => [
      recentReading(at, 30, { temperatureC: fahrenheitToCelsius(98.9), plateletPerMicrolitre: 142000, hematocritPercent: 37 }, 'sumaiya-1'),
      recentReading(at, 4, { temperatureC: fahrenheitToCelsius(98.4), plateletPerMicrolitre: 165000, hematocritPercent: 37 }, 'sumaiya-2'),
    ]),
  ]
}
