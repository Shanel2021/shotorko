import { useTranslation } from 'react-i18next'
import { EMERGENCY_NUMBERS } from '../../config/constants'
import { useCheckIns, usePatient } from '../../shared/api/queries'
import { getPatientOverview, urgentReasonKey } from '../../shared/lib/overview'
import { ButtonLink } from '../../shared/ui/Button'
import { AlertIcon, PhoneIcon } from '../../shared/ui/Icons'

type CallButtonProps = {
  number: string
  label: string
  hint: string
}

function CallButton({ number, label, hint }: CallButtonProps) {
  return (
    <a
      href={`tel:${number}`}
      className="flex min-h-14 items-center gap-3 rounded-control bg-status-urgent px-4 py-3 text-on-brand hover:bg-text"
    >
      <PhoneIcon className="size-6 shrink-0" />
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-semibold">{label}</span>
        <span className="text-sm">{hint}</span>
      </span>
    </a>
  )
}

function useUrgentReasonLabels(): string[] {
  const { t } = useTranslation()
  const patientQuery = usePatient()
  const checkInsQuery = useCheckIns()
  if (!patientQuery.data || !checkInsQuery.data) return []
  const overview = getPatientOverview(patientQuery.data, checkInsQuery.data, new Date())
  return overview.assessment.urgentReasons.map((reason) => t(urgentReasonKey(reason)))
}

export function GoToHospitalPage() {
  const { t } = useTranslation()
  const reasons = useUrgentReasonLabels()

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-2">
        <h1 className="flex items-center gap-2 text-[1.75rem] leading-tight font-semibold text-status-urgent">
          <AlertIcon className="size-8 shrink-0" />
          {t('escalation.title')}
        </h1>
        <p>{t('escalation.body')}</p>
      </section>

      <div className="flex flex-col gap-3">
        <CallButton
          number={EMERGENCY_NUMBERS.national}
          label={t('escalation.call999')}
          hint={t('escalation.call999Hint')}
        />
        <CallButton
          number={EMERGENCY_NUMBERS.healthHotline}
          label={t('escalation.call16263')}
          hint={t('escalation.call16263Hint')}
        />
      </div>

      <section>
        <h2 className="text-lg font-semibold">{t('escalation.whyTitle')}</h2>
        {reasons.length > 0 ? (
          <ul className="mt-2 list-disc ps-5">
            {reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2">{t('escalation.whyFallback')}</p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">{t('escalation.bringTitle')}</h2>
        <ul className="mt-2 list-disc ps-5">
          <li>{t('escalation.bring.reports')}</li>
          <li>{t('escalation.bring.medicines')}</li>
          <li>{t('escalation.bring.phone')}</li>
        </ul>
      </section>

      <ButtonLink to="/summary" variant="secondary">
        {t('escalation.openSummary')}
      </ButtonLink>
    </div>
  )
}
