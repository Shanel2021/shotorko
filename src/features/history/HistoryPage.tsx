import { useTranslation } from 'react-i18next'
import { useCheckIns, usePatient } from '../../shared/api/queries'
import type { CheckIn } from '../../shared/api/types'
import { formatDateTime, formatNumber } from '../../shared/lib/format'
import { useLanguage } from '../../shared/lib/language'
import { getPatientOverview } from '../../shared/lib/overview'
import { formatTemperature, useTemperatureUnit } from '../../shared/lib/units'
import { ButtonLink } from '../../shared/ui/Button'
import { ErrorState, Skeleton } from '../../shared/ui/LoadState'
import { IllnessTimeline } from '../../shared/readings/IllnessTimeline'

type CheckInEntryProps = {
  checkIn: CheckIn
}

function CheckInEntry({ checkIn }: CheckInEntryProps) {
  const { t } = useTranslation()
  const language = useLanguage()
  const unit = useTemperatureUnit()
  const signs = checkIn.warningSigns.map((sign) => t(`signs.${sign}.label`)).join(', ')
  return (
    <li className="flex flex-col gap-1 border-b border-border py-3 last:border-b-0">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-text-muted tabular-nums">{formatDateTime(new Date(checkIn.recordedAt), language)}</span>
        <span className="text-lg font-semibold tabular-nums">
          {checkIn.temperatureC === null ? t('common.notRecorded') : formatTemperature(checkIn.temperatureC, unit, language)}
        </span>
      </div>
      <span className={checkIn.warningSigns.length > 0 ? 'font-semibold' : 'text-text-muted'}>
        {checkIn.warningSigns.length > 0 ? t('history.warningSignsLogged', { signs }) : t('history.noWarningSigns')}
      </span>
      {checkIn.plateletPerMicrolitre !== null && checkIn.hematocritPercent !== null ? (
        <span className="text-sm tabular-nums">
          {t('history.labs', {
            platelet: formatNumber(checkIn.plateletPerMicrolitre, language),
            hematocrit: formatNumber(checkIn.hematocritPercent, language, 1),
          })}
        </span>
      ) : null}
    </li>
  )
}

export default function HistoryPage() {
  const { t } = useTranslation()
  const patientQuery = usePatient()
  const checkInsQuery = useCheckIns()

  if (patientQuery.isPending || checkInsQuery.isPending) return <Skeleton lines={5} />
  if (patientQuery.isError || checkInsQuery.isError) {
    return (
      <ErrorState
        message={t('history.loadError')}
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

  const checkIns = checkInsQuery.data
  const overview = getPatientOverview(patient, checkIns, new Date())
  const newestFirst = [...checkIns].sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt))

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t('history.title')}</h1>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t('history.timelineTitle')}</h2>
        <IllnessTimeline feverStartDate={patient.feverStartDate} illnessDay={overview.illnessDay} checkIns={checkIns} />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t('history.readingsTitle')}</h2>
        {newestFirst.length === 0 ? (
          <div className="flex flex-col gap-3">
            <p>{t('history.empty')}</p>
            <ButtonLink to="/check-in">{t('today.addCheckIn')}</ButtonLink>
          </div>
        ) : (
          <ul>
            {newestFirst.map((checkIn) => (
              <CheckInEntry key={checkIn.id} checkIn={checkIn} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
