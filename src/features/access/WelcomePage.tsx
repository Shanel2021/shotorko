import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate } from 'react-router'
import { setRole, useRole } from '../../shared/lib/role'
import { BrandMark } from '../../shared/ui/BrandMark'
import { UserIcon, SummaryIcon } from '../../shared/ui/Icons'
import { LanguageSwitch } from '../../shared/ui/LanguageSwitch'

type ChoiceProps = {
  icon: ReactNode
  title: string
  hint: string
}

function ChoiceContent({ icon, title, hint }: ChoiceProps) {
  return (
    <>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-brand-soft text-brand">{icon}</span>
      <span className="flex flex-col text-left">
        <span className="text-lg font-semibold">{title}</span>
        <span className="text-sm text-text-muted">{hint}</span>
      </span>
    </>
  )
}

const CHOICE =
  'flex min-h-20 w-full items-center gap-4 rounded-panel border border-border bg-surface-raised p-4 hover:border-text'

export default function WelcomePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const role = useRole()

  if (role === 'family') return <Navigate to="/" replace />
  if (role === 'doctor') return <Navigate to="/doctor" replace />

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col gap-8 px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-xl font-semibold">
          <BrandMark />
          {t('app.name')}
        </span>
        <LanguageSwitch />
      </header>

      <main className="flex flex-1 flex-col gap-6">
        <p className="text-2xl leading-snug font-semibold">{t('welcome.lead')}</p>
        <section className="flex flex-col gap-3">
          <h1 className="text-lg font-semibold text-text-muted">{t('welcome.chooseTitle')}</h1>
          <button
            type="button"
            className={CHOICE}
            onClick={() => {
              setRole('family')
              void navigate('/')
            }}
          >
            <ChoiceContent icon={<UserIcon className="size-6" />} title={t('welcome.family')} hint={t('welcome.familyHint')} />
          </button>
          <Link to="/doctor/sign-in" className={CHOICE}>
            <ChoiceContent icon={<SummaryIcon className="size-6" />} title={t('welcome.doctor')} hint={t('welcome.doctorHint')} />
          </Link>
        </section>
      </main>

      <p className="text-sm text-text-muted">{t('disclaimer')}</p>
    </div>
  )
}
