import { addHours, differenceInCalendarDays, differenceInHours, parseISO } from 'date-fns'
import type { CheckIn, UrineOutput, WarningSign } from '../shared/api/types'

export const SOURCES = {
  who: 'WHO (2009). Dengue: guidelines for diagnosis, treatment, prevention and control.',
  cdc: 'CDC. Dengue: clinical presentation and warning signs, guidance for healthcare providers.',
  dghs: 'DGHS Bangladesh. National guideline for clinical management of dengue.',
} as const

type SourceId = keyof typeof SOURCES

export type Status = 'stable' | 'watch' | 'urgent'
export type UrgentReason = WarningSign | 'reducedUrineOutput' | 'risingHematocritFallingPlatelet'
export type WatchReason = 'criticalWindow' | 'nearCriticalWindow' | 'noRecentCheckIn' | 'incompleteCheckIn' | 'fallingPlatelet'
export type IllnessPhase = 'fever' | 'critical' | 'recovery'

export interface Assessment {
  status: Status
  urgentReasons: UrgentReason[]
  watchReasons: WatchReason[]
}

export const CRITICAL_WINDOW = { firstDay: 3, lastDay: 7, sources: ['who', 'cdc', 'dghs'] satisfies SourceId[] } as const

// Escalation-leaning margin: families are told to watch closely one day before and after the window.
export const NEAR_CRITICAL_WINDOW_DAYS = 1

// Product choice, not a clinical source: a check-in older than this no longer counts as current.
export const CURRENT_CHECK_IN_HOURS = 24

// Product choice, not a clinical source: check in twice a day around the critical window, once a day otherwise.
export const CHECK_IN_INTERVAL_HOURS = { aroundCriticalWindow: 12, otherDays: 24 } as const

export const WARNING_SIGN_RULES: Record<WarningSign, { sources: SourceId[] }> = {
  severeAbdominalPain: { sources: ['who', 'cdc', 'dghs'] },
  persistentVomiting: { sources: ['who', 'cdc', 'dghs'] },
  mucosalBleeding: { sources: ['who', 'cdc', 'dghs'] },
  bloodInVomitOrStool: { sources: ['cdc'] },
  lethargyOrRestlessness: { sources: ['who', 'cdc', 'dghs'] },
  rapidBreathing: { sources: ['who', 'cdc'] },
  fluidAccumulation: { sources: ['who', 'cdc', 'dghs'] },
}

export const URINE_OUTPUT_RULE: { escalatesOn: readonly UrineOutput[]; sources: SourceId[] } = {
  escalatesOn: ['reduced', 'none'],
  sources: ['who', 'dghs'],
}

export const LAB_TREND_RULE = { sources: ['who', 'cdc'] satisfies SourceId[] } as const

export function getIllnessDay(feverStartDate: string, now: Date): number {
  return Math.max(1, differenceInCalendarDays(now, parseISO(feverStartDate)) + 1)
}

export function isInCriticalWindow(illnessDay: number): boolean {
  return illnessDay >= CRITICAL_WINDOW.firstDay && illnessDay <= CRITICAL_WINDOW.lastDay
}

function isNearCriticalWindow(illnessDay: number): boolean {
  return (
    illnessDay >= CRITICAL_WINDOW.firstDay - NEAR_CRITICAL_WINDOW_DAYS &&
    illnessDay <= CRITICAL_WINDOW.lastDay + NEAR_CRITICAL_WINDOW_DAYS
  )
}

export function getIllnessPhase(illnessDay: number): IllnessPhase {
  if (illnessDay < CRITICAL_WINDOW.firstDay) return 'fever'
  if (illnessDay <= CRITICAL_WINDOW.lastDay) return 'critical'
  return 'recovery'
}

function newestFirst(checkIns: readonly CheckIn[]): CheckIn[] {
  return [...checkIns].sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt))
}

type LabTrend = 'risingHematocritFallingPlatelet' | 'fallingPlatelet' | null

function getLabTrend(ordered: readonly CheckIn[]): LabTrend {
  const platelets = ordered.flatMap((checkIn) => (checkIn.plateletPerMicrolitre === null ? [] : [checkIn.plateletPerMicrolitre]))
  const hematocrits = ordered.flatMap((checkIn) => (checkIn.hematocritPercent === null ? [] : [checkIn.hematocritPercent]))
  const [latestPlatelet, previousPlatelet] = platelets
  const [latestHematocrit, previousHematocrit] = hematocrits
  const plateletFalling =
    latestPlatelet !== undefined && previousPlatelet !== undefined && latestPlatelet < previousPlatelet
  const hematocritRising =
    latestHematocrit !== undefined && previousHematocrit !== undefined && latestHematocrit > previousHematocrit
  if (plateletFalling && hematocritRising) return 'risingHematocritFallingPlatelet'
  if (plateletFalling) return 'fallingPlatelet'
  return null
}

interface AssessmentInput {
  illnessDay: number
  checkIns: readonly CheckIn[]
  now: Date
}

export function assessStatus({ illnessDay, checkIns, now }: AssessmentInput): Assessment {
  const ordered = newestFirst(checkIns)
  const current = ordered.filter(
    (checkIn) => differenceInHours(now, new Date(checkIn.recordedAt)) < CURRENT_CHECK_IN_HOURS,
  )

  const urgentReasons = new Set<UrgentReason>()
  for (const checkIn of current) {
    checkIn.warningSigns.forEach((sign) => urgentReasons.add(sign))
    if (checkIn.urineOutput !== null && URINE_OUTPUT_RULE.escalatesOn.includes(checkIn.urineOutput)) {
      urgentReasons.add('reducedUrineOutput')
    }
  }

  const labTrend = getLabTrend(ordered)
  if (labTrend === 'risingHematocritFallingPlatelet') urgentReasons.add(labTrend)

  const watchReasons = new Set<WatchReason>()
  if (isInCriticalWindow(illnessDay)) watchReasons.add('criticalWindow')
  else if (isNearCriticalWindow(illnessDay)) watchReasons.add('nearCriticalWindow')

  const latest = current[0]
  if (latest === undefined) watchReasons.add('noRecentCheckIn')
  else if (latest.temperatureC === null || latest.urineOutput === null) watchReasons.add('incompleteCheckIn')

  if (labTrend === 'fallingPlatelet') watchReasons.add('fallingPlatelet')

  const status: Status = urgentReasons.size > 0 ? 'urgent' : watchReasons.size > 0 ? 'watch' : 'stable'
  return { status, urgentReasons: [...urgentReasons], watchReasons: [...watchReasons] }
}

export function getNextCheckInDue(checkIns: readonly CheckIn[], illnessDay: number, now: Date): Date {
  const latest = newestFirst(checkIns)[0]
  if (latest === undefined) return now
  const interval = isNearCriticalWindow(illnessDay)
    ? CHECK_IN_INTERVAL_HOURS.aroundCriticalWindow
    : CHECK_IN_INTERVAL_HOURS.otherDays
  const due = addHours(new Date(latest.recordedAt), interval)
  return due < now ? now : due
}
