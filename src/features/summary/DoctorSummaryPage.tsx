import { parseISO } from 'date-fns'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useCheckIns, usePatient } from '../../shared/api/queries'
import { formatDate, formatDateTime, formatNumber } from '../../shared/lib/format'
import { CheckInTable } from '../../shared/readings/CheckInTable'
import { useLanguage } from '../../shared/lib/language'
import { getPatientOverview, urgentReasonKey } from '../../shared/lib/overview'
import { Button, ButtonLink } from '../../shared/ui/Button'
import { ErrorState, Skeleton } from '../../shared/ui/LoadState'
import { StatusLabel } from '../../shared/ui/status'

type FactProps = {
  term: string
  children: ReactNode
}

function Fact({ term, children }: FactProps) {
  return (
    <div className="flex flex-col border-b border-border py-2 last:border-b-0">
      <dt className="text-sm text-text-muted">{term}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export default function DoctorSummaryPage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const patientQuery = usePatient()
  const checkInsQuery = useCheckIns()

  if (patientQuery.isPending || checkInsQuery.isPending) return <Skeleton lines={6} />
  if (patientQuery.isError || checkInsQuery.isError) {
    return (
      <ErrorState
        message={t('summary.loadError')}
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
        <ButtonLink to="/patient">{t('today.noPatientAction')}</ButtonLink>
      </section>
    )
  }

  const checkIns = [...checkInsQuery.data].sort((a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt))
  const overview = getPatientOverview(patient, checkIns, new Date())
  const reasons = overview.assessment.urgentReasons.map((reason) => t(urgentReasonKey(reason)))
  const conditions = patient.knownConditions.map((condition) => t(`patient.conditions.${condition}`))

  return (
    <article className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{t('summary.title')}</h1>
        <p className="text-text-muted print:hidden">{t('summary.intro')}</p>
        <p className="text-sm text-text-muted tabular-nums">
          {t('summary.prepared', { date: formatDateTime(new Date(), language) })}
        </p>
      </header>

      <dl className="rounded-panel border border-border bg-surface-raised px-4 py-1">
        <Fact term={t('summary.patient')}>{patient.name}</Fact>
        <Fact term={t('summary.ageGroup')}>{t(`patient.age.${patient.ageGroup}`)}</Fact>
        <Fact term={t('summary.conditions')}>{conditions.length > 0 ? conditions.join(', ') : t('common.none')}</Fact>
        <Fact term={t('summary.feverStart')}>
          <span className="tabular-nums">{formatDate(parseISO(patient.feverStartDate), language)}</span>
        </Fact>
        <Fact term={t('summary.illnessDay')}>
          <span className="tabular-nums">{formatNumber(overview.illnessDay, language)}</span>
        </Fact>
        <Fact term={t('summary.currentStatus')}>
          <StatusLabel status={overview.assessment.status} />
        </Fact>
        {reasons.length > 0 ? <Fact term={t('summary.reasons')}>{reasons.join(', ')}</Fact> : null}
      </dl>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t('summary.readingsTitle')}</h2>
        {checkIns.length === 0 ? (
          <p>{t('summary.empty')}</p>
        ) : (
          <CheckInTable checkIns={checkIns} />
        )}
      </section>

      <p className="text-sm text-text-muted">{t('disclaimer')}</p>

      <Button variant="secondary" className="print:hidden" onClick={() => window.print()}>
        {t('summary.print')}
      </Button>
    </article>
  )
}
