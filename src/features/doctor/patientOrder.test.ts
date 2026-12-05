import { buildDoctorPanel, buildSampleData } from '../../shared/api/sample-data'
import type { DoctorPatientRecord } from '../../shared/api/types'
import { rankPatients } from './patientOrder'

const now = new Date('2026-12-04T10:00:00Z')

function samplePanel(): DoctorPatientRecord[] {
  const family = buildSampleData(now)
  return [
    { ...family, area: 'Mirpur', caregiverPhone: null, referral: null, notes: [] },
    ...buildDoctorPanel(now).map((entry) => ({ ...entry, referral: null, notes: [] })),
  ]
}

describe('rankPatients', () => {
  it('puts patients who must go to hospital first, then watch closely, then stable', () => {
    const statuses = rankPatients(samplePanel(), now).map((ranked) => ranked.overview.assessment.status)
    expect(statuses).toEqual(['urgent', 'urgent', 'watch', 'watch', 'watch', 'stable'])
  })

  it('shows the later day of illness first within the same status', () => {
    const watching = rankPatients(samplePanel(), now).filter((ranked) => ranked.overview.assessment.status === 'watch')
    const days = watching.map((ranked) => ranked.overview.illnessDay)
    expect(days).toEqual([...days].sort((a, b) => b - a))
  })
})
