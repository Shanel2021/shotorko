import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, ScrollRestoration, useNavigate } from 'react-router'
import { useDoctorAccount, useSignOutDoctor } from '../../shared/api/queries'
import { setRole, useRole } from '../../shared/lib/role'
import { BrandMark } from '../../shared/ui/BrandMark'
import { LanguageSwitch } from '../../shared/ui/LanguageSwitch'
import { ErrorState, Skeleton } from '../../shared/ui/LoadState'

export default function DoctorShell() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const role = useRole()
  const accountQuery = useDoctorAccount()
  const signOut = useSignOutDoctor()

  if (accountQuery.isPending) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <Skeleton lines={4} />
      </div>
    )
  }
  if (accountQuery.isError) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <ErrorState message={t('doctor.loadError')} onRetry={() => void accountQuery.refetch()} />
      </div>
    )
  }
  if (accountQuery.data === null) return <Navigate to={role === 'doctor' ? '/doctor/sign-in' : '/welcome'} replace />

  const doctor = accountQuery.data

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-surface-raised">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="flex items-center gap-2">
            <BrandMark />
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-semibold">{t('app.name')}</span>
              <span className="text-sm text-text-muted">{t('doctor.portal')}</span>
            </span>
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex flex-col leading-tight md:text-right">
              <span className="font-semibold">{doctor.name}</span>
              <span className="text-sm text-text-muted">{doctor.hospital}</span>
            </span>
            <LanguageSwitch />
            <button
              type="button"
              disabled={signOut.isPending}
              onClick={() =>
                signOut.mutate(undefined, {
                  onSuccess: () => {
                    setRole(null)
                    void navigate('/welcome')
                  },
                })
              }
              className="min-h-11 rounded-control border border-border px-3 text-sm font-semibold hover:border-text"
            >
              {t('doctor.signOut')}
            </button>
          </div>
        </div>
      </header>
      <p className="mx-auto mt-4 w-full max-w-5xl px-4">
        <span className="block rounded-control bg-brand-soft px-3 py-1.5 text-sm">{t('doctor.sampleData')}</span>
      </p>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
