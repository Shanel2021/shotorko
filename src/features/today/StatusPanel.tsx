import { useTranslation } from 'react-i18next'
import type { Assessment, Status } from '../../config/clinical-rules'
import { CRITICAL_WINDOW } from '../../config/clinical-rules'
import { formatNumber } from '../../shared/lib/format'
import { useLanguage } from '../../shared/lib/language'
import { StatusIcon } from '../../shared/ui/status'

const PANEL: Record<Status, string> = {
  stable: 'bg-status-stable-soft',
  watch: 'bg-status-watch-soft',
  urgent: 'bg-status-urgent-soft',
}

const WORD: Record<Status, string> = {
  stable: 'text-status-stable',
  watch: 'text-status-watch',
  urgent: 'text-status-urgent',
}

type StatusPanelProps = {
  assessment: Assessment
}

function useExplanation(assessment: Assessment): string {
  const { t } = useTranslation()
  const language = useLanguage()
  const window = {
    first: formatNumber(CRITICAL_WINDOW.firstDay, language),
    last: formatNumber(CRITICAL_WINDOW.lastDay, language),
  }
  if (assessment.status === 'urgent') return t('explain.urgent')
  const [firstReason] = assessment.watchReasons
  if (firstReason === undefined) return t('explain.stable')
  return t(`explain.${firstReason}`, window)
}

export function StatusPanel({ assessment }: StatusPanelProps) {
  const { t } = useTranslation()
  const explanation = useExplanation(assessment)
  return (
    <section aria-live="polite" className={`rounded-panel p-5 ${PANEL[assessment.status]}`}>
      <div key={assessment.status} className="animate-status-in flex items-center gap-3">
        <StatusIcon status={assessment.status} className="size-9 shrink-0" />
        <h2 className={`text-[1.75rem] leading-tight font-semibold ${WORD[assessment.status]}`}>
          {t(`status.${assessment.status}`)}
        </h2>
      </div>
      <p className="mt-3 text-text">{explanation}</p>
    </section>
  )
}
