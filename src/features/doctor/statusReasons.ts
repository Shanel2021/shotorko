import { useTranslation } from 'react-i18next'
import { CRITICAL_WINDOW, type Assessment } from '../../config/clinical-rules'
import { formatNumber } from '../../shared/lib/format'
import { useLanguage } from '../../shared/lib/language'
import { urgentReasonKey } from '../../shared/lib/overview'

export function useStatusReasons(): (assessment: Assessment) => string[] {
  const { t } = useTranslation()
  const language = useLanguage()
  const window = {
    first: formatNumber(CRITICAL_WINDOW.firstDay, language),
    last: formatNumber(CRITICAL_WINDOW.lastDay, language),
  }
  return (assessment) => {
    if (assessment.status === 'urgent') return assessment.urgentReasons.map((reason) => t(urgentReasonKey(reason)))
    if (assessment.status === 'watch') return assessment.watchReasons.map((reason) => t(`doctor.watchReasons.${reason}`, window))
    return [t('doctor.stableReason')]
  }
}
