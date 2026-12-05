import { useTranslation } from 'react-i18next'
import { Button } from './Button'

type ErrorStateProps = {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="flex flex-col gap-4 rounded-panel border border-border bg-surface-raised p-5">
      <p>{message}</p>
      <Button variant="secondary" onClick={onRetry}>
        {t('common.tryAgain')}
      </Button>
    </div>
  )
}

type SkeletonProps = {
  lines?: number
}

export function Skeleton({ lines = 3 }: SkeletonProps) {
  const { t } = useTranslation()
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3">
      <span className="sr-only">{t('common.loading')}</span>
      {Array.from({ length: lines }, (_, line) => (
        <div key={line} className={`h-5 rounded-control bg-border ${line === 0 ? 'h-20' : ''}`} />
      ))}
    </div>
  )
}
