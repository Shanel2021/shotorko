import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SAMPLE_VOICE_ANSWER } from '../../shared/api/sample-data'
import { MicrophoneIcon } from '../../shared/ui/Icons'

const SAMPLE_PLAYBACK_MS = 1600

type VoiceAnswerPrototypeProps = {
  onAnswer: (answer: typeof SAMPLE_VOICE_ANSWER) => void
}

export function VoiceAnswerPrototype({ onAnswer }: VoiceAnswerPrototypeProps) {
  const { t } = useTranslation()
  const [state, setState] = useState<'idle' | 'listening' | 'heard'>('idle')
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )

  function playSample() {
    setState('listening')
    timer.current = window.setTimeout(() => {
      setState('heard')
      onAnswer(SAMPLE_VOICE_ANSWER)
    }, SAMPLE_PLAYBACK_MS)
  }

  return (
    <section className="flex flex-col gap-3 rounded-panel border border-border bg-surface-raised p-4">
      <button
        type="button"
        onClick={playSample}
        disabled={state === 'listening'}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control border border-brand px-4 font-semibold text-brand hover:bg-brand-soft disabled:opacity-60"
      >
        <MicrophoneIcon className="size-5" />
        {state === 'listening' ? t('voice.listening') : t('voice.button')}
      </button>
      <p className="text-sm text-text-muted">{t('voice.hint')}</p>
      {state === 'heard' ? (
        <div role="status" className="animate-saved-in flex flex-col gap-1 border-t border-border pt-3">
          <p className="text-sm font-semibold text-text-muted">{t('voice.heard')}</p>
          <p lang="bn">“{SAMPLE_VOICE_ANSWER.transcript}”</p>
          <p className="text-sm font-semibold">{t('voice.filled')}</p>
        </div>
      ) : null}
    </section>
  )
}
