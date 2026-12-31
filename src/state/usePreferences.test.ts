import { describe, it, expect } from 'vitest'
import { formatDuration, sanitizePreferences, DEFAULT_PREFERENCES } from './usePreferences'

describe('sanitizePreferences', () => {
  it('drops malformed or stale stored fields', () => {
    const p = sanitizePreferences({
      place: { name: 'X', latitude: 200, longitude: 0, zone: 'Asia/Kolkata' },
      date: '2027-02-31',
      ayanamsa: 'bogus',
      hour12: 'yes',
      lang: 'fr',
    })
    expect(p.place).toEqual(DEFAULT_PREFERENCES.place)
    expect(p.date).toBe(DEFAULT_PREFERENCES.date)
    expect(p.ayanamsa).toBe('lahiri')
    expect(p.hour12).toBe(false)
    expect(p.lang).toBeNull()
  })

  it('repairs an unknown zone and keeps valid fields', () => {
    const p = sanitizePreferences({
      place: { name: 'Delhi', latitude: 28.6139, longitude: 77.209, zone: 'Foo/Bar' },
      date: '2027-01-01',
      lang: 'hi',
    })
    expect(p.place.zone).toBe('Asia/Kolkata')
    expect(p.date).toBe('2027-01-01')
    expect(p.lang).toBe('hi')
  })
})

describe('formatDuration', () => {
  it('formats a JD span in hours and minutes', () => {
    expect(formatDuration(10 / 24 + 20 / 1440)).toBe('10h 20m')
    expect(formatDuration(0.5)).toBe('12h 0m')
  })

  it('carries a rounded 60th minute into the hour', () => {
    expect(formatDuration(1 / 24 - 0.2 / 1440)).toBe('1h 0m')
  })
})
