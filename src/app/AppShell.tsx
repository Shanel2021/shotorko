import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { usePatient } from '../shared/api/queries'
import { setRole, useRole } from '../shared/lib/role'
import { BrandMark } from '../shared/ui/BrandMark'
import { LanguageSwitch } from '../shared/ui/LanguageSwitch'
import { HistoryIcon, SummaryIcon, TodayIcon } from '../shared/ui/Icons'

type NavItemProps = {
  to: string
  icon: ReactNode
  label: string
}

function NavItem({ to, icon, label }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
          isActive ? 'text-brand' : 'text-text-muted hover:text-text'
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  )
}

export function AppShell() {
  const { t } = useTranslation()
  const role = useRole()
  const patientQuery = usePatient()
  const isSample = patientQuery.data?.isSample === true

  if (role === null) return <Navigate to="/welcome" replace />
  if (role === 'doctor') return <Navigate to="/doctor" replace />

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col bg-surface sm:border-x sm:border-border">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-control focus:bg-surface-raised focus:p-3"
      >
        {t('app.skipToContent')}
      </a>
      <header className="flex items-center justify-between gap-3 px-4 pt-4 pb-3 print:hidden">
        <span className="flex items-center gap-2 text-xl font-semibold">
          <BrandMark />
          {t('app.name')}
        </span>
        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <button
            type="button"
            onClick={() => setRole(null)}
            className="min-h-11 rounded-control border border-border px-3 text-sm font-semibold hover:border-text"
          >
            {t('app.signOut')}
          </button>
        </div>
      </header>
      {isSample ? (
        <p className="mx-4 mb-2 rounded-control bg-brand-soft px-3 py-1.5 text-sm text-text print:hidden">{t('app.sampleData')}</p>
      ) : null}
      <main id="main" className="flex-1 px-4 pt-2 pb-28 print:pb-4">
        <Outlet />
      </main>
      <ScrollRestoration />
      <nav
        aria-label={t('nav.label')}
        className="fixed inset-x-0 bottom-0 mx-auto flex w-full max-w-[420px] border-t border-border bg-surface-raised print:hidden"
      >
        <NavItem to="/" icon={<TodayIcon className="size-6" />} label={t('nav.today')} />
        <NavItem to="/history" icon={<HistoryIcon className="size-6" />} label={t('nav.history')} />
        <NavItem to="/summary" icon={<SummaryIcon className="size-6" />} label={t('nav.summary')} />
      </nav>
    </div>
  )
}
