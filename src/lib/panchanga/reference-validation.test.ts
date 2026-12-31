import { describe, it, expect } from 'vitest'
import { computePanchanga } from './compute'
import { toZone } from '../location/timezone'

/** Government of India reference panchang, 31 Dec 2026, Delhi — published values. */
describe('government reference panchang cross-check, 2026-12-31', () => {
  const p = computePanchanga({ year: 2026, month: 12, day: 31, latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' })
  const mins = (jd: number) => {
    const d = toZone(jd, 'Asia/Kolkata')
    return d.hour * 60 + d.minute + d.second / 60
  }

  it('matches tithi, nakshatra and yoga', () => {
    expect(p.tithi.name).toBe('Ashtami')
    expect(p.tithi.paksha).toBe('krishna')
    expect(p.nakshatra.name).toBe('Hasta')
    expect(p.yoga.name).toBe('Shobhana')
  })

  it('matches end times to within 3 minutes (published to the minute)', () => {
    expect(Math.abs(mins(p.tithi.endJD) - (12 * 60 + 33))).toBeLessThan(3)
    expect(Math.abs(mins(p.nakshatra.endJD) - (16 * 60 + 14))).toBeLessThan(3)
    expect(Math.abs(mins(p.yoga.endJD) - (12 * 60 + 27))).toBeLessThan(3)
  })
})
