import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Status } from '../../config/clinical-rules'
import { useDoctorPatients } from '../../shared/api/queries'
import { formatDateTime, formatNumber } from '../../shared/lib/format'
import { useLanguage } from '../../shared/lib/language'
import { CheckCircleIcon } from '../../shared/ui/Icons'
import { ErrorState, Skeleton } from '../../shared/ui/LoadState'
import { StatusLabel } from '../../shared/ui/status'
import { rankPatients, type RankedPatient } from './patientOrder'
import { useStatusReasons } from './statusReasons'

type Filter = 'all' | Status

const FILTERS: Filter[] = ['all', 'urgent', 'watch', 'stable']

const ROW_EDGE: Record<Status, string> = {
  urgent: 'border-s-status-urgent',
  watch: 'border-s-status-watch',
  stable: 'border-s-status-stable',
}

type PatientRowProps = {
  ranked: RankedPatient
}

function PatientRow({ ranked }: PatientRowProps) {
  const { t } = useTranslation()
  const language = useLanguage()
  const reasonsFor = useStatusReasons()
  const { record, overview } = ranked
  const [mainReason] = reasonsFor(overview.assessment)
  const latest = [...record.checkIns].sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt))[0]

  return (
    <li>
      <Link
        to={`/doctor/patients/${record.patient.id}`}
        className={`grid gap-2 border-s-4 bg-surface-raised px-4 py-3 hover:bg-brand-soft md:grid-cols-[1.3fr_0.6fr_1fr_1.6fr] md:items-center ${ROW_EDGE[overview.assessment.status]}`}
      >
        <span className="flex flex-col">
          <span className="font-semibold">{record.patient.name}</span>
          <span className="text-sm text-text-muted">
            {t(`patient.age.${record.patient.ageGroup}`)}
            {record.area ? `, ${record.area}` : ''}
          </span>
        </span>
        <span className="tabular-nums">{t('doctor.day', { day: formatNumber(overview.illnessDay, language) })}</span>
        <span className="flex flex-col gap-1">
          <StatusLabel status={overview.assessment.status} />
          {record.referral ? (
            <span className="inline-flex items-center gap-1 text-sm text-text-muted">
              <CheckCircleIcon className="size-4" />
              {t('doctor.referralConfirmed')}
            </span>
          ) : null}
        </span>
        <span className="flex flex-col text-sm">
          <span>{mainReason}</span>
          <span className="text-text-muted tabular-nums">
            {latest
              ? t('doctor.lastCheckIn', { time: formatDateTime(new Date(latest.recordedAt), language) })
              : t('doctor.noCheckIn')}
          </span>
        </span>
      </Link>
    </li>
  )
}

export default function DoctorDashboardPage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const patientsQuery = useDoctorPatients()
  const [filter, setFilter] = useState<Filter>('all')

  if (patientsQuery.isPending) return <Skeleton lines={6} />
  if (patientsQuery.isError) {
    return <ErrorState message={t('doctor.loadError')} onRetry={() => void patientsQuery.refetch()} />
  }

  const ranked = rankPatients(patientsQuery.data, new Date())
  const countFor = (option: Filter) =>
    option === 'all' ? ranked.length : ranked.filter((entry) => entry.overview.assessment.status === option).length
  const visible = filter === 'all' ? ranked : ranked.filter((entry) => entry.overview.assessment.status === filter)

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-2xl font-semibold">{t('doctor.patientsTitle')}</h1>
        <p className="text-text-muted">{t('doctor.patientsIntro')}</p>
      </header>

      <div role="group" aria-label={t('doctor.filterLabel')} className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
            className={`min-h-11 rounded-control border px-3 text-sm font-semibold tabular-nums ${
              filter === option ? 'border-text bg-text text-on-brand' : 'border-border bg-surface-raised hover:border-text'
            }`}
          >
            {option === 'all' ? t('doctor.all') : t(`status.${option}`)} ({formatNumber(countFor(option), language)})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p>{t('doctor.noPatients')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((entry) => (
            <PatientRow key={entry.record.patient.id} ranked={entry} />
          ))}
        </ul>
      )}
    </div>
  )
}
