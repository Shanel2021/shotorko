import { addHours, subHours } from 'date-fns'
import {
  assessStatus,
  getIllnessDay,
  getIllnessPhase,
  getNextCheckInDue,
  WARNING_SIGN_RULES,
} from './clinical-rules'
import { WARNING_SIGNS, type CheckIn } from '../shared/api/types'

const now = new Date('2026-12-04T10:00:00Z')

function checkIn(overrides: Partial<CheckIn> = {}): CheckIn {
  return {
    id: 'c1',
    recordedAt: subHours(now, 2).toISOString(),
    temperatureC: 37.2,
    warningSigns: [],
    symptoms: [],
    fluidIntakeGlasses: 8,
    urineOutput: 'normal',
    plateletPerMicrolitre: null,
    hematocritPercent: null,
    ...overrides,
  }
}

describe('warning signs', () => {
  it.each(WARNING_SIGNS)('escalates to hospital when "%s" is logged', (sign) => {
    const result = assessStatus({ illnessDay: 9, checkIns: [checkIn({ warningSigns: [sign] })], now })
    expect(result.status).toBe('urgent')
    expect(result.urgentReasons).toContain(sign)
  })

  it('cites at least one source for every warning sign', () => {
    WARNING_SIGNS.forEach((sign) => expect(WARNING_SIGN_RULES[sign].sources.length).toBeGreaterThan(0))
  })

  it('keeps a warning sign from earlier today even after a clear check-in', () => {
    const earlier = checkIn({ id: 'c1', recordedAt: subHours(now, 6).toISOString(), warningSigns: ['persistentVomiting'] })
    const later = checkIn({ id: 'c2', recordedAt: subHours(now, 1).toISOString() })
    expect(assessStatus({ illnessDay: 9, checkIns: [earlier, later], now }).status).toBe('urgent')
  })
})

describe('urine output', () => {
  it.each(['reduced', 'none'] as const)('escalates to hospital when urine output is %s', (urineOutput) => {
    const result = assessStatus({ illnessDay: 9, checkIns: [checkIn({ urineOutput })], now })
    expect(result.status).toBe('urgent')
    expect(result.urgentReasons).toContain('reducedUrineOutput')
  })
})

describe('lab trend', () => {
  const earlier = checkIn({ id: 'c1', recordedAt: subHours(now, 20).toISOString(), plateletPerMicrolitre: 130000, hematocritPercent: 40 })

  it('escalates to hospital when hematocrit rises while platelets fall', () => {
    const latest = checkIn({ id: 'c2', plateletPerMicrolitre: 90000, hematocritPercent: 45 })
    const result = assessStatus({ illnessDay: 9, checkIns: [earlier, latest], now })
    expect(result.status).toBe('urgent')
    expect(result.urgentReasons).toContain('risingHematocritFallingPlatelet')
  })

  it('asks the family to watch closely when only platelets fall', () => {
    const latest = checkIn({ id: 'c2', plateletPerMicrolitre: 90000, hematocritPercent: 39 })
    const result = assessStatus({ illnessDay: 9, checkIns: [earlier, latest], now })
    expect(result.status).toBe('watch')
    expect(result.watchReasons).toContain('fallingPlatelet')
  })
})

describe('critical window', () => {
  it.each([3, 5, 7])('asks the family to watch closely on day %i', (illnessDay) => {
    const result = assessStatus({ illnessDay, checkIns: [checkIn()], now })
    expect(result.status).toBe('watch')
    expect(result.watchReasons).toContain('criticalWindow')
  })

  it.each([2, 8])('asks the family to watch closely next to the window, on day %i', (illnessDay) => {
    const result = assessStatus({ illnessDay, checkIns: [checkIn()], now })
    expect(result.watchReasons).toContain('nearCriticalWindow')
  })

  it('names the phase for each day', () => {
    expect(getIllnessPhase(1)).toBe('fever')
    expect(getIllnessPhase(4)).toBe('critical')
    expect(getIllnessPhase(9)).toBe('recovery')
  })
})

describe('missing data never reads as stable', () => {
  it('watches closely when there are no check-ins', () => {
    expect(assessStatus({ illnessDay: 10, checkIns: [], now }).watchReasons).toContain('noRecentCheckIn')
  })

  it('watches closely when the last check-in is older than a day', () => {
    const old = checkIn({ recordedAt: subHours(now, 30).toISOString() })
    expect(assessStatus({ illnessDay: 10, checkIns: [old], now }).status).toBe('watch')
  })

  it('watches closely when the temperature or urine answer is missing', () => {
    expect(assessStatus({ illnessDay: 10, checkIns: [checkIn({ temperatureC: null })], now }).status).toBe('watch')
    expect(assessStatus({ illnessDay: 10, checkIns: [checkIn({ urineOutput: null })], now }).status).toBe('watch')
  })
})

describe('stable', () => {
  it('is stable only outside the window with a complete, current check-in and no warning signs', () => {
    expect(assessStatus({ illnessDay: 10, checkIns: [checkIn()], now }).status).toBe('stable')
  })
})

describe('illness day and next check-in', () => {
  it('counts the fever start date as day 1', () => {
    expect(getIllnessDay('2026-12-04', now)).toBe(1)
    expect(getIllnessDay('2026-11-30', now)).toBe(5)
  })

  it('asks for a check-in every 12 hours around the critical window', () => {
    const latest = checkIn({ recordedAt: subHours(now, 2).toISOString() })
    expect(getNextCheckInDue([latest], 5, now)).toEqual(addHours(now, 10))
  })

  it('asks for a check-in now when one is overdue or none exist', () => {
    expect(getNextCheckInDue([], 5, now)).toEqual(now)
    const old = checkIn({ recordedAt: subHours(now, 30).toISOString() })
    expect(getNextCheckInDue([old], 10, now)).toEqual(now)
  })
})
