import { useTranslation } from 'react-i18next'
import type { Status } from '../../config/clinical-rules'
import { AlertIcon, CheckCircleIcon, EyeIcon } from './Icons'

const STATUS_TEXT: Record<Status, string> = {
  stable: 'text-status-stable',
  watch: 'text-status-watch',
  urgent: 'text-status-urgent',
}

type StatusIconProps = {
  status: Status
  className?: string
}

export function StatusIcon({ status, className = '' }: StatusIconProps) {
  const classes = `${STATUS_TEXT[status]} ${className}`
  if (status === 'urgent') return <AlertIcon className={classes} />
  if (status === 'watch') return <EyeIcon className={classes} />
  return <CheckCircleIcon className={classes} />
}

type StatusLabelProps = {
  status: Status
}

export function StatusLabel({ status }: StatusLabelProps) {
  const { t } = useTranslation()
  return (
    <span className={`inline-flex items-center gap-2 font-semibold ${STATUS_TEXT[status]}`}>
      <StatusIcon status={status} className="size-5" />
      {t(`status.${status}`)}
    </span>
  )
}
