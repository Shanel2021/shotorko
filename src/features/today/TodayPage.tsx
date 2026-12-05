import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { useCheckIns, useFamilyNotes, usePatient } from '../../shared/api/queries'
import { formatDateTime, formatNumber, formatTime } from '../../shared/lib/format'
import { useLanguage } from '../../shared/lib/language'
import { getPatientOverview } from '../../shared/lib/overview'
import { ButtonLink } from '../../shared/ui/Button'
import { CheckCircleIcon, ClockIcon, NoteIcon, UserIcon } from '../../shared/ui/Icons'
import { ErrorState, Skeleton } from '../../shared/ui/LoadState'
import { StatusPanel } from './StatusPanel'

function SavedNotice() {
  const { t } = useTranslation()
  const location = useLocation()
  const saved = (location.state as { checkInSaved?: boolean } | null)?.checkInSaved === true
  if (!saved) return null
  return (
    <p role="status" className="animate-saved-in flex items-center gap-2 font-semibold text-status-stable">
      <CheckCircleIcon className="size-5" />
      {t('today.saved')}
    </p>
  )
}

function LatestDoctorNote() {
  const { t } = useTranslation()
  const language = useLanguage()
  const notesQuery = useFamilyNotes()
  const latest = notesQuery.data?.at(-1)
  if (latest === undefined) return null
  return (
    <section className="flex gap-3 rounded-panel border border-border bg-surface-raised p-4">
      <NoteIcon className="mt-0.5 size-5 shrink-0 text-brand" />
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold">{t('today.doctorNoteTitle', { doctor: latest.doctorName })}</h2>
        <p>{latest.text}</p>
        <p className="text-sm text-text-muted tabular-nums">{formatDateTime(new Date(latest.writtenAt), language)}</p>
      </div>
    </section>
  )
}

export default function TodayPage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const patientQuery = usePatient()
  const checkInsQuery = useCheckIns()

  if (patientQuery.isPending || checkInsQuery.isPending) return <Skeleton lines={4} />

  if (patientQuery.isError || checkInsQuery.isError) {
    return (
      <ErrorState
        message={t('today.loadError')}
        onRetry={() => {
          void patientQuery.refetch()
          void checkInsQuery.refetch()
        }}
      />
    )
  }

  const patient = patientQuery.data
  if (patient === null) {
    return (
      <section className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">{t('today.noPatientTitle')}</h1>
        <p>{t('today.noPatientBody')}</p>
        <ButtonLink to="/patient">{t('today.noPatientAction')}</ButtonLink>
      </section>
    )
  }

  const checkIns = checkInsQuery.data
  const overview = getPatientOverview(patient, checkIns, new Date())
  const urgent = overview.assessment.status === 'urgent'
  const dueNow = overview.nextCheckInDue.getTime() <= Date.now()

  return (
    <div className="flex flex-col gap-5">
      <SavedNotice />
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl leading-tight font-semibold">{patient.name}</h1>
          <p className="text-text-muted tabular-nums">
            {t('illness.dayAndPhase', {
              day: formatNumber(overview.illnessDay, language),
              phase: t(`illness.phase.${overview.phase}`),
            })}
          </p>
        </div>
        <Link
          to="/patient"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-control text-text-muted hover:text-text"
        >
          <UserIcon className="size-6" />
          <span className="sr-only">{t('today.editPatient')}</span>
        </Link>
      </header>

      <StatusPanel assessment={overview.assessment} />

      <LatestDoctorNote />

      {urgent ? (
        <ButtonLink to="/hospital" variant="urgent">
          {t('today.seeWhatToDo')}
        </ButtonLink>
      ) : (
        <ButtonLink to="/check-in">{t('today.addCheckIn')}</ButtonLink>
      )}

      {urgent ? null : (
        <p className="flex items-center gap-2 text-text-muted tabular-nums">
          <ClockIcon className="size-5 shrink-0" />
          {dueNow
            ? t('today.nextCheckInNow')
            : t('today.nextCheckIn', { time: formatTime(overview.nextCheckInDue, language) })}
        </p>
      )}

      {checkIns.length === 0 ? <p className="text-text-muted">{t('today.noCheckIns')}</p> : null}
    </div>
  )
}
