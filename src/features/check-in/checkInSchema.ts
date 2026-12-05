import { z } from 'zod'
import { SYMPTOMS, URINE_OUTPUTS, WARNING_SIGNS } from '../../shared/api/types'
import { parseLocalisedNumber } from '../../shared/lib/format'
import { fromCelsius, TEMPERATURE_INPUT_RANGE_C, type TemperatureUnit } from '../../shared/lib/units'

const PLATELET_RANGE = { min: 1000, max: 1500000 }
const HEMATOCRIT_RANGE = { min: 10, max: 80 }
const FLUID_GLASSES_RANGE = { min: 0, max: 40 }

function optionalNumberIn(range: { min: number; max: number }, integer = false) {
  return z
    .string()
    .trim()
    .refine((text) => {
      if (text === '') return true
      const value = parseLocalisedNumber(text)
      if (value === null) return false
      if (integer && !Number.isInteger(value)) return false
      return value >= range.min && value <= range.max
    })
}

export function temperatureRange(unit: TemperatureUnit) {
  return {
    min: Math.round(fromCelsius(TEMPERATURE_INPUT_RANGE_C.min, unit) * 10) / 10,
    max: Math.round(fromCelsius(TEMPERATURE_INPUT_RANGE_C.max, unit) * 10) / 10,
  }
}

export function createCheckInSchema(unit: TemperatureUnit) {
  return z.object({
    temperature: optionalNumberIn(temperatureRange(unit)),
    warningSigns: z.array(z.enum(WARNING_SIGNS)),
    symptoms: z.array(z.enum(SYMPTOMS)),
    fluidIntakeGlasses: optionalNumberIn(FLUID_GLASSES_RANGE, true),
    urineOutput: z.enum(URINE_OUTPUTS).nullable(),
    platelet: optionalNumberIn(PLATELET_RANGE, true),
    hematocrit: optionalNumberIn(HEMATOCRIT_RANGE),
  })
}

export type CheckInFormValues = z.infer<ReturnType<typeof createCheckInSchema>>

export const EMPTY_CHECK_IN: CheckInFormValues = {
  temperature: '',
  warningSigns: [],
  symptoms: [],
  fluidIntakeGlasses: '',
  urineOutput: null,
  platelet: '',
  hematocrit: '',
}
