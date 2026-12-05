import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useCheckIns, usePatient, useSaveCheckIn } from '../../shared/api/queries'
import { SYMPTOMS, URINE_OUTPUTS, WARNING_SIGNS, type NewCheckIn } from '../../shared/api/types'
import { formatNumber, parseLocalisedNumber } from '../../shared/lib/format'
import { useLanguage } from '../../shared/lib/language'
import { getPatientOverview } from '../../shared/lib/overview'
import { fromCelsius, setTemperatureUnit, toCelsius, useTemperatureUnit, type TemperatureUnit } from '../../shared/lib/units'
import { Button } from '../../shared/ui/Button'
import { ChoiceRow } from '../../shared/ui/ChoiceRow'
import { createCheckInSchema, EMPTY_CHECK_IN, temperatureRange, type CheckInFormValues } from './checkInSchema'
import { VoiceAnswerPrototype } from './VoiceAnswerPrototype'

const INPUT =
  'min-h-12 w-full rounded-control border border-border bg-surface-raised px-3 py-2 text-lg tabular-nums aria-invalid:border-text'

function toNewCheckIn(values: CheckInFormValues, unit: TemperatureUnit): NewCheckIn {
  const temperature = parseLocalisedNumber(values.temperature)
  return {
    temperatureC: temperature === null ? null : toCelsius(temperature, unit),
    warningSigns: values.warningSigns,
    symptoms: values.symptoms,
    fluidIntakeGlasses: parseLocalisedNumber(values.fluidIntakeGlasses),
    urineOutput: values.urineOutput,
    plateletPerMicrolitre: parseLocalisedNumber(values.platelet),
    hematocritPercent: parseLocalisedNumber(values.hematocrit),
  }
}

type FieldErrorProps = {
  id: string
  message: string | null
}

function FieldError({ id, message }: FieldErrorProps) {
  if (message === null) return null
  return (
    <p id={id} className="text-sm font-semibold text-text">
      {message}
    </p>
  )
}

export function CheckInPage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const navigate = useNavigate()
  const unit = useTemperatureUnit()
  const patientQuery = usePatient()
  const checkInsQuery = useCheckIns()
  const saveCheckIn = useSaveCheckIn()
  const schema = useMemo(() => createCheckInSchema(unit), [unit])
  const range = temperatureRange(unit)

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<CheckInFormValues>({ resolver: zodResolver(schema), defaultValues: EMPTY_CHECK_IN })

  function changeUnit(nextUnit: TemperatureUnit) {
    if (nextUnit === unit) return
    const entered = parseLocalisedNumber(getValues('temperature'))
    if (entered !== null) {
      const converted = fromCelsius(toCelsius(entered, unit), nextUnit)
      setValue('temperature', String(Math.round(converted * 10) / 10))
    }
    setTemperatureUnit(nextUnit)
  }

  function fillFromVoice(answer: { temperatureF: number; warningSigns: CheckInFormValues['warningSigns'] }) {
    const temperature = fromCelsius(toCelsius(answer.temperatureF, 'F'), unit)
    setValue('temperature', String(Math.round(temperature * 10) / 10), { shouldValidate: true })
    const ticked = new Set([...getValues('warningSigns'), ...answer.warningSigns])
    setValue('warningSigns', WARNING_SIGNS.filter((sign) => ticked.has(sign)))
  }

  function submit(values: CheckInFormValues) {
    saveCheckIn.mutate(toNewCheckIn(values, unit), {
      onSuccess: (saved) => {
        const patient = patientQuery.data
        const checkIns = checkInsQuery.data ?? []
        const urgent =
          patient !== null &&
          patient !== undefined &&
          getPatientOverview(patient, [...checkIns, saved], new Date()).assessment.status === 'urgent'
        void navigate(urgent ? '/hospital' : '/', urgent ? undefined : { state: { checkInSaved: true } })
      },
    })
  }

  const temperatureError = errors.temperature
    ? t('checkIn.temperatureError', {
        min: `${formatNumber(range.min, language, 1)}°${unit}`,
        max: `${formatNumber(range.max, language, 1)}°${unit}`,
      })
    : null

  return (
    <form onSubmit={(event) => void handleSubmit(submit)(event)} noValidate className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold">{t('checkIn.title')}</h1>
        <p className="text-text-muted">{t('checkIn.intro')}</p>
      </header>

      <VoiceAnswerPrototype onAnswer={fillFromVoice} />

      <div className="flex flex-col gap-2">
        <label htmlFor="temperature" className="font-semibold">
          {t('checkIn.temperatureLabel')}
        </label>
        <div className="flex gap-2">
          <input
            id="temperature"
            inputMode="decimal"
            autoComplete="off"
            className={INPUT}
            aria-invalid={temperatureError !== null}
            aria-describedby="temperature-hint temperature-error"
            {...register('temperature')}
          />
          <div role="group" aria-label={t('checkIn.unitLabel')} className="flex shrink-0 rounded-control border border-border">
            {(['F', 'C'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={unit === option}
                onClick={() => changeUnit(option)}
                className={`min-h-12 min-w-12 px-3 font-semibold tabular-nums first:rounded-s-control last:rounded-e-control ${
                  unit === option ? 'bg-text text-on-brand' : 'bg-surface-raised text-text-muted'
                }`}
              >
                °{option}
              </button>
            ))}
          </div>
        </div>
        <p id="temperature-hint" className="text-sm text-text-muted">
          {t('checkIn.temperatureHint')}
        </p>
        <FieldError id="temperature-error" message={temperatureError} />
      </div>

      <fieldset className="rounded-panel border-2 border-status-watch bg-surface-raised px-4 pt-3 pb-1">
        <legend className="px-1 text-lg font-semibold">{t('checkIn.warningTitle')}</legend>
        <p className="text-sm text-text-muted">{t('checkIn.warningHint')}</p>
        {WARNING_SIGNS.map((sign) => (
          <ChoiceRow
            key={sign}
            id={`sign-${sign}`}
            type="checkbox"
            value={sign}
            label={t(`signs.${sign}.label`)}
            hint={t(`signs.${sign}.hint`) || undefined}
            {...register('warningSigns')}
          />
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 font-semibold">{t('checkIn.urineLabel')}</legend>
        {URINE_OUTPUTS.map((output) => (
          <ChoiceRow
            key={output}
            id={`urine-${output}`}
            type="radio"
            value={output}
            label={t(`checkIn.urine.${output}`)}
            {...register('urineOutput')}
          />
        ))}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="fluids" className="font-semibold">
          {t('checkIn.fluidsLabel')}
        </label>
        <input
          id="fluids"
          inputMode="numeric"
          autoComplete="off"
          className={`${INPUT} max-w-32`}
          aria-invalid={errors.fluidIntakeGlasses !== undefined}
          aria-describedby="fluids-hint fluids-error"
          {...register('fluidIntakeGlasses')}
        />
        <p id="fluids-hint" className="text-sm text-text-muted">
          {t('checkIn.fluidsHint')}
        </p>
        <FieldError id="fluids-error" message={errors.fluidIntakeGlasses ? t('checkIn.fluidsError') : null} />
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 font-semibold">{t('checkIn.symptomsTitle')}</legend>
        {SYMPTOMS.map((symptom) => (
          <ChoiceRow
            key={symptom}
            id={`symptom-${symptom}`}
            type="checkbox"
            value={symptom}
            label={t(`checkIn.symptoms.${symptom}`)}
            {...register('symptoms')}
          />
        ))}
      </fieldset>

      <details className="rounded-panel border border-border bg-surface-raised px-4 py-3">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">{t('checkIn.labsTitle')}</summary>
        <div className="flex flex-col gap-4 pb-2">
          <p className="text-sm text-text-muted">{t('checkIn.labsHint')}</p>
          <div className="flex flex-col gap-2">
            <label htmlFor="platelet" className="font-semibold">
              {t('checkIn.plateletLabel')}
            </label>
            <input
              id="platelet"
              inputMode="numeric"
              autoComplete="off"
              className={INPUT}
              aria-invalid={errors.platelet !== undefined}
              aria-describedby="platelet-error"
              {...register('platelet')}
            />
            <FieldError id="platelet-error" message={errors.platelet ? t('checkIn.plateletError') : null} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="hematocrit" className="font-semibold">
              {t('checkIn.hematocritLabel')}
            </label>
            <input
              id="hematocrit"
              inputMode="decimal"
              autoComplete="off"
              className={INPUT}
              aria-invalid={errors.hematocrit !== undefined}
              aria-describedby="hematocrit-error"
              {...register('hematocrit')}
            />
            <FieldError id="hematocrit-error" message={errors.hematocrit ? t('checkIn.hematocritError') : null} />
          </div>
        </div>
      </details>

      {saveCheckIn.isError ? (
        <p role="alert" className="rounded-panel border border-border bg-surface-raised p-4 font-semibold">
          {t('checkIn.saveError')}
        </p>
      ) : null}

      <Button type="submit" disabled={saveCheckIn.isPending}>
        {saveCheckIn.isPending ? t('checkIn.saving') : t('checkIn.save')}
      </Button>
    </form>
  )
}
