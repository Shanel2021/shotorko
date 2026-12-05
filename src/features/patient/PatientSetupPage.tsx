import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { setRole } from '../../shared/lib/role'
import { useLoadSamplePatient, usePatient, useSavePatient } from '../../shared/api/queries'
import { AGE_GROUPS, KNOWN_CONDITIONS, type Patient } from '../../shared/api/types'
import { Button } from '../../shared/ui/Button'
import { ChoiceRow } from '../../shared/ui/ChoiceRow'
import { ErrorState, Skeleton } from '../../shared/ui/LoadState'
import { patientSchema, todayAsInputValue, type PatientFormValues } from './patientSchema'

type PatientFormProps = {
  patient: Patient | null
}

function PatientForm({ patient }: PatientFormProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const savePatient = useSavePatient()
  const loadSample = useLoadSamplePatient()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name: patient?.name ?? '',
      ageGroup: patient?.ageGroup,
      feverStartDate: patient?.feverStartDate ?? todayAsInputValue(),
      knownConditions: patient?.knownConditions ?? [],
    },
  })

  function submit(values: PatientFormValues) {
    savePatient.mutate(values, { onSuccess: () => void navigate('/') })
  }

  return (
    <form onSubmit={(event) => void handleSubmit(submit)(event)} noValidate className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t('patient.title')}</h1>

      <div className="flex flex-col gap-2">
        <label htmlFor="patient-name" className="font-semibold">
          {t('patient.nameLabel')}
        </label>
        <input
          id="patient-name"
          autoComplete="off"
          className="min-h-12 rounded-control border border-border bg-surface-raised px-3 py-2 text-lg"
          aria-invalid={errors.name !== undefined}
          aria-describedby="patient-name-error"
          {...register('name')}
        />
        {errors.name ? (
          <p id="patient-name-error" className="text-sm font-semibold">
            {t('patient.nameError')}
          </p>
        ) : null}
      </div>

      <fieldset className="flex flex-col">
        <legend className="mb-1 font-semibold">{t('patient.ageLabel')}</legend>
        {AGE_GROUPS.map((group) => (
          <ChoiceRow
            key={group}
            id={`age-${group}`}
            type="radio"
            value={group}
            label={t(`patient.age.${group}`)}
            {...register('ageGroup')}
          />
        ))}
        {errors.ageGroup ? <p className="text-sm font-semibold">{t('patient.ageError')}</p> : null}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="fever-start" className="font-semibold">
          {t('patient.feverStartLabel')}
        </label>
        <input
          id="fever-start"
          type="date"
          max={todayAsInputValue()}
          className="min-h-12 rounded-control border border-border bg-surface-raised px-3 py-2 text-lg tabular-nums"
          aria-invalid={errors.feverStartDate !== undefined}
          aria-describedby="fever-start-hint fever-start-error"
          {...register('feverStartDate')}
        />
        <p id="fever-start-hint" className="text-sm text-text-muted">
          {t('patient.feverStartHint')}
        </p>
        {errors.feverStartDate ? (
          <p id="fever-start-error" className="text-sm font-semibold">
            {t('patient.feverStartError')}
          </p>
        ) : null}
      </div>

      <fieldset className="flex flex-col">
        <legend className="font-semibold">{t('patient.conditionsLabel')}</legend>
        <p className="text-sm text-text-muted">{t('patient.conditionsHint')}</p>
        {KNOWN_CONDITIONS.map((condition) => (
          <ChoiceRow
            key={condition}
            id={`condition-${condition}`}
            type="checkbox"
            value={condition}
            label={t(`patient.conditions.${condition}`)}
            {...register('knownConditions')}
          />
        ))}
      </fieldset>

      <p className="text-sm text-text-muted">{t('disclaimer')}</p>

      {savePatient.isError ? (
        <p role="alert" className="rounded-panel border border-border bg-surface-raised p-4 font-semibold">
          {t('patient.saveError')}
        </p>
      ) : null}

      <Button type="submit" disabled={savePatient.isPending}>
        {savePatient.isPending ? t('patient.saving') : t('patient.save')}
      </Button>
      <Button
        variant="secondary"
        disabled={loadSample.isPending}
        onClick={() => loadSample.mutate(undefined, { onSuccess: () => void navigate('/') })}
      >
        {t('patient.restoreSample')}
      </Button>
      <button
        type="button"
        onClick={() => {
          setRole(null)
          void navigate('/welcome')
        }}
        className="min-h-11 self-start font-semibold text-brand underline"
      >
        {t('patient.switchUser')}
      </button>
    </form>
  )
}

export default function PatientSetupPage() {
  const { t } = useTranslation()
  const patientQuery = usePatient()
  if (patientQuery.isPending) return <Skeleton lines={5} />
  if (patientQuery.isError) {
    return <ErrorState message={t('patient.loadError')} onRetry={() => void patientQuery.refetch()} />
  }
  return <PatientForm patient={patientQuery.data} />
}
