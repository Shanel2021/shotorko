import { format } from 'date-fns'
import { bn } from 'date-fns/locale/bn'
import { enGB } from 'date-fns/locale/en-GB'
import type { Language } from '../../i18n'

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']

export function localiseDigits(text: string, language: Language): string {
  if (language === 'en') return text
  return text.replace(/[0-9]/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit)
}

export function formatNumber(value: number, language: Language, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en-US', {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value)
}

export function formatDateTime(date: Date, language: Language): string {
  const locale = language === 'bn' ? bn : enGB
  return localiseDigits(format(date, 'd MMM, h:mm a', { locale }), language)
}

export function formatDate(date: Date, language: Language): string {
  const locale = language === 'bn' ? bn : enGB
  return localiseDigits(format(date, 'd MMMM yyyy', { locale }), language)
}

export function formatTime(date: Date, language: Language): string {
  const locale = language === 'bn' ? bn : enGB
  return localiseDigits(format(date, 'h:mm a', { locale }), language)
}

export function parseLocalisedNumber(text: string): number | null {
  const normalised = text
    .trim()
    .replace(/[০-৯]/g, (digit) => String(BANGLA_DIGITS.indexOf(digit)))
    .replace(/,/g, '')
  if (normalised === '' || !/^\d+(\.\d+)?$/.test(normalised)) return null
  return Number(normalised)
}
