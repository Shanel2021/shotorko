import { celsiusToFahrenheit, fahrenheitToCelsius, formatTemperature, toCelsius } from './units'

describe('temperature units', () => {
  it('converts between Celsius and Fahrenheit', () => {
    expect(celsiusToFahrenheit(37)).toBeCloseTo(98.6)
    expect(fahrenheitToCelsius(104)).toBeCloseTo(40)
  })

  it('stores entries in Celsius whichever unit was used', () => {
    expect(toCelsius(102.2, 'F')).toBeCloseTo(39)
    expect(toCelsius(39, 'C')).toBe(39)
  })

  it('formats with Bangla digits in Bangla', () => {
    expect(formatTemperature(39, 'F', 'bn')).toBe('১০২.২°F')
    expect(formatTemperature(39, 'C', 'en')).toBe('39°C')
  })
})
