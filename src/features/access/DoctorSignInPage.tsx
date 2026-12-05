import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'
import { useSignInDoctor } from '../../shared/api/queries'
import { DEMO_DOCTOR_CREDENTIALS } from '../../shared/api/sample-data'
import { ServiceError } from '../../shared/api/service'
import { setRole } from '../../shared/lib/role'
import { BrandMark } from '../../shared/ui/BrandMark'
import { Button } from '../../shared/ui/Button'
import { LanguageSwitch } from '../../shared/ui/LanguageSwitch'

const signInSchema = z.object({
  email: z.string().trim().min(1),
  password: z.string().min(1),
})

type SignInValues = z.infer<typeof signInSchema>

const INPUT = 'min-h-12 rounded-control border border-border bg-surface-raised px-3 py-2 text-lg'

export default function DoctorSignInPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const signIn = useSignInDoctor()
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SignInValues>({ resolver: zodResolver(signInSchema), defaultValues: { email: '', password: '' } })

  function submit(values: SignInValues) {
    signIn.mutate(values, {
      onSuccess: () => {
        setRole('doctor')
        void navigate('/doctor')
      },
    })
  }

  const signInError =
    signIn.error instanceof ServiceError && signIn.error.reason === 'invalidCredentials'
      ? t('doctorSignIn.invalid')
      : t('doctorSignIn.unavailable')

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col gap-6 px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-xl font-semibold">
          <BrandMark />
          {t('app.name')}
        </span>
        <LanguageSwitch />
      </header>

      <main className="flex flex-col gap-6">
        <form onSubmit={(event) => void handleSubmit(submit)(event)} noValidate className="flex flex-col gap-5">
          <h1 className="text-2xl font-semibold">{t('doctorSignIn.title')}</h1>
          <div className="flex flex-col gap-2">
            <label htmlFor="doctor-email" className="font-semibold">
              {t('doctorSignIn.emailLabel')}
            </label>
            <input
              id="doctor-email"
              type="email"
              autoComplete="username"
              className={INPUT}
              aria-invalid={errors.email !== undefined}
              aria-describedby="doctor-email-error"
              {...register('email')}
            />
            {errors.email ? (
              <p id="doctor-email-error" className="text-sm font-semibold">
                {t('doctorSignIn.emailError')}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="doctor-password" className="font-semibold">
              {t('doctorSignIn.passwordLabel')}
            </label>
            <input
              id="doctor-password"
              type="password"
              autoComplete="current-password"
              className={INPUT}
              aria-invalid={errors.password !== undefined}
              aria-describedby="doctor-password-error"
              {...register('password')}
            />
            {errors.password ? (
              <p id="doctor-password-error" className="text-sm font-semibold">
                {t('doctorSignIn.passwordError')}
              </p>
            ) : null}
          </div>
          {signIn.isError ? (
            <p role="alert" className="rounded-panel border border-border bg-surface-raised p-4 font-semibold">
              {signInError}
            </p>
          ) : null}
          <Button type="submit" disabled={signIn.isPending}>
            {signIn.isPending ? t('doctorSignIn.submitting') : t('doctorSignIn.submit')}
          </Button>
        </form>

        <section className="flex flex-col gap-3 rounded-panel bg-brand-soft p-4">
          <h2 className="font-semibold">{t('doctorSignIn.demoTitle')}</h2>
          <p className="text-sm">
            {t('doctorSignIn.demoBody', { email: DEMO_DOCTOR_CREDENTIALS.email, password: DEMO_DOCTOR_CREDENTIALS.password })}
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              setValue('email', DEMO_DOCTOR_CREDENTIALS.email)
              setValue('password', DEMO_DOCTOR_CREDENTIALS.password)
            }}
          >
            {t('doctorSignIn.useDemo')}
          </Button>
        </section>

        <Link to="/welcome" className="inline-flex min-h-11 items-center font-semibold text-brand underline">
          {t('doctorSignIn.back')}
        </Link>
      </main>
    </div>
  )
}
