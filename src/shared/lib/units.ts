import { useSyncExternalStore } from 'react'
import { readStored, writeStored } from './storage'
import { formatNumber } from './format'
import type { Language } from '../../i18n'

export type TemperatureUnit = 'F' | 'C'

export const TEMPERATURE_INPUT_RANGE_C = { min: 34, max: 43.5 } as const

const UNIT_KEY = 'shotorko.temperatureUnit'
const listeners = new Set<() => void>()
let currentUnit: TemperatureUnit = readStored(UNIT_KEY) === 'C' ? 'C' : 'F'

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32
}

export function fahrenheitToCelsius(fahrenheit: number): number {
  return ((fahrenheit - 32) * 5) / 9
}

export function fromCelsius(celsius: number, unit: TemperatureUnit): number {
  return unit === 'F' ? celsiusToFahrenheit(celsius) : celsius
}

export function toCelsius(value: number, unit: TemperatureUnit): number {
  return unit === 'F' ? fahrenheitToCelsius(value) : value
}

export function formatTemperature(celsius: number, unit: TemperatureUnit, language: Language): string {
  return `${formatNumber(fromCelsius(celsius, unit), language, 1)}°${unit}`
}

export function setTemperatureUnit(unit: TemperatureUnit): void {
  currentUnit = unit
  writeStored(UNIT_KEY, unit)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTemperatureUnit(): TemperatureUnit {
  return useSyncExternalStore(subscribe, () => currentUnit)
}
