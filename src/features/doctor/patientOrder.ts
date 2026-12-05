import type { Status } from '../../config/clinical-rules'
import type { DoctorPatientRecord } from '../../shared/api/types'
import { getPatientOverview, type PatientOverview } from '../../shared/lib/overview'

export interface RankedPatient {
  record: DoctorPatientRecord
  overview: PatientOverview
}

const STATUS_RANK: Record<Status, number> = { urgent: 0, watch: 1, stable: 2 }

export function rankPatients(records: readonly DoctorPatientRecord[], now: Date): RankedPatient[] {
  return records
    .map((record) => ({ record, overview: getPatientOverview(record.patient, record.checkIns, now) }))
    .sort(
      (a, b) =>
        STATUS_RANK[a.overview.assessment.status] - STATUS_RANK[b.overview.assessment.status] ||
        b.overview.illnessDay - a.overview.illnessDay,
    )
}
