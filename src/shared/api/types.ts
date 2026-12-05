export const AGE_GROUPS = ['infant', 'toddler', 'child', 'youngAdult', 'adult', 'older'] as const
export type AgeGroup = (typeof AGE_GROUPS)[number]

export const KNOWN_CONDITIONS = ['diabetes', 'highBloodPressure', 'heartDisease', 'kidneyDisease', 'pregnancy'] as const
export type KnownCondition = (typeof KNOWN_CONDITIONS)[number]

export const WARNING_SIGNS = [
  'severeAbdominalPain',
  'persistentVomiting',
  'mucosalBleeding',
  'bloodInVomitOrStool',
  'lethargyOrRestlessness',
  'rapidBreathing',
  'fluidAccumulation',
] as const
export type WarningSign = (typeof WARNING_SIGNS)[number]

export const SYMPTOMS = ['headache', 'bodyPain', 'rash', 'nausea'] as const
export type Symptom = (typeof SYMPTOMS)[number]

export const URINE_OUTPUTS = ['normal', 'reduced', 'none'] as const
export type UrineOutput = (typeof URINE_OUTPUTS)[number]

export interface Patient {
  id: string
  name: string
  ageGroup: AgeGroup
  feverStartDate: string
  knownConditions: KnownCondition[]
  isSample: boolean
}

export type PatientDetails = Omit<Patient, 'id' | 'isSample'>

export interface CheckIn {
  id: string
  recordedAt: string
  temperatureC: number | null
  warningSigns: WarningSign[]
  symptoms: Symptom[]
  fluidIntakeGlasses: number | null
  urineOutput: UrineOutput | null
  plateletPerMicrolitre: number | null
  hematocritPercent: number | null
}

export type NewCheckIn = Omit<CheckIn, 'id' | 'recordedAt'>

export interface DoctorAccount {
  id: string
  name: string
  hospital: string
  email: string
}

export interface DoctorNote {
  id: string
  patientId: string
  doctorName: string
  text: string
  writtenAt: string
}

export interface ReferralConfirmation {
  patientId: string
  confirmedAt: string
}

export interface DoctorPatientRecord {
  patient: Patient
  area: string | null
  caregiverPhone: string | null
  checkIns: CheckIn[]
  referral: ReferralConfirmation | null
  notes: DoctorNote[]
}
