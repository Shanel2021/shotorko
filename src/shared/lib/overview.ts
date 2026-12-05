import {
  assessStatus,
  getIllnessDay,
  getIllnessPhase,
  getNextCheckInDue,
  type Assessment,
  type IllnessPhase,
  type UrgentReason,
} from '../../config/clinical-rules'
import type { CheckIn, Patient } from '../api/types'

export interface PatientOverview {
  illnessDay: number
  phase: IllnessPhase
  assessment: Assessment
  nextCheckInDue: Date
}

export function getPatientOverview(patient: Patient, checkIns: readonly CheckIn[], now: Date): PatientOverview {
  const illnessDay = getIllnessDay(patient.feverStartDate, now)
  return {
    illnessDay,
    phase: getIllnessPhase(illnessDay),
    assessment: assessStatus({ illnessDay, checkIns, now }),
    nextCheckInDue: getNextCheckInDue(checkIns, illnessDay, now),
  }
}

export function urgentReasonKey(reason: UrgentReason): string {
  return reason === 'reducedUrineOutput' || reason === 'risingHematocritFallingPlatelet'
    ? `reasons.${reason}`
    : `signs.${reason}.label`
}
