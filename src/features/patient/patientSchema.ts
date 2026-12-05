import { format, isAfter, parseISO, startOfDay } from 'date-fns'
import { z } from 'zod'
import { AGE_GROUPS, KNOWN_CONDITIONS } from '../../shared/api/types'

export const patientSchema = z.object({
  name: z.string().trim().min(1),
  ageGroup: z.enum(AGE_GROUPS),
  feverStartDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((date) => !isAfter(startOfDay(parseISO(date)), startOfDay(new Date()))),
  knownConditions: z.array(z.enum(KNOWN_CONDITIONS)),
})

export type PatientFormValues = z.infer<typeof patientSchema>

export function todayAsInputValue(): string {
  return format(new Date(), 'yyyy-MM-dd')
}
