/**
 * Accuracy checks against independently verifiable reference values.
 *
 * These are the anchor tests: if the astronomy core is wrong, nothing else
 * in the app can be right.
 */

import { describe, it, expect } from 'vitest'
import { ayanamsa } from './ayanamsa'
import { elongation, sunLongitude, siderealSunLongitude } from './ephemeris'
import { dateToJD, jdToDate, JD_J2000 } from './julian'
import { norm360 } from './angle'

describe('julian day', () => {
  it('converts the J2000 epoch correctly', () => {
    const d = jdToDate(JD_J2000)
    expect(d.getUTCFullYear()).toBe(2000)
    expect(d.getUTCMonth()).toBe(0)
    expect(d.getUTCDate()).toBe(1)
    expect(d.getUTCHours()).toBe(12)
  })

  it('round-trips a date', () => {
    const d = new Date('2026-10-21T06:30:00Z')
    const jd = dateToJD(d)
    expect(jdToDate(jd).getTime()).toBe(d.getTime())
  })

  it('matches the known J2000 value', () => {
    expect(JD_J2000).toBe(2451545.0)
  })
})

describe('ayanamsa', () => {
  it('matches the Lahiri J2000 anchor of 23.85709°', () => {
    expect(ayanamsa(JD_J2000, 'lahiri')).toBeCloseTo(23.85709, 6)
  })

  it('matches the documented 2025-01-01 value of ~24.206°', () => {
    // The methodology doc: "At 2025-01-01, T ≈ 0.25, so arcsec ≈ 1257
    // ≈ 0.349°, giving ayanāṁśa ≈ 23.857 + 0.349 ≈ 24.206°".
    const jd = dateToJD(new Date('2025-01-01T00:00:00Z'))
    expect(ayanamsa(jd, 'lahiri')).toBeCloseTo(24.206, 2)
  })

  it('grows at ~50.29 arcsec per year', () => {
    const jd0 = dateToJD(new Date('2000-01-01T00:00:00Z'))
    const jd1 = dateToJD(new Date('2001-01-01T00:00:00Z'))
    const diff = (ayanamsa(jd1, 'lahiri') - ayanamsa(jd0, 'lahiri')) * 3600
    expect(diff).toBeGreaterThan(50.0)
    expect(diff).toBeLessThan(50.6)
  })

  it('returns zero for the tropical system', () => {
    expect(ayanamsa(JD_J2000, 'tropical')).toBe(0)
  })
})

describe('ephemeris', () => {
  it('puts the Sun at ~280° on 2026-01-01 (Capricorn, tropical)', () => {
    // Tropical longitude of the Sun in late January 2026 is ~281°.
    const jd = dateToJD(new Date('2026-01-01T00:00:00Z'))
    const lon = sunLongitude(jd)
    expect(lon).toBeGreaterThan(278)
    expect(lon).toBeLessThan(284)
  })

  it('puts the Sun at ~90° on the June solstice', () => {
    // The tropical zodiac's zero is the March equinox, so the June
    // solstice is at 90°, the September equinox at 180°, and December
    // solstice at 270°.
    const jd = dateToJD(new Date('2026-06-21T08:00:00Z'))
    const lon = sunLongitude(jd)
    expect(Math.abs(lon - 90)).toBeLessThan(1)
  })

  it('puts the Sun at ~0° on the March equinox', () => {
    const jd = dateToJD(new Date('2026-03-20T14:46:00Z'))
    const lon = sunLongitude(jd)
    expect(Math.abs(lon - 0)).toBeLessThan(1)
  })

  it('puts the Sun at ~180° on the September equinox', () => {
    const jd = dateToJD(new Date('2026-09-23T00:00:00Z'))
    const lon = sunLongitude(jd)
    expect(Math.abs(lon - 180)).toBeLessThan(1)
  })

  it('keeps elongation in [0, 360)', () => {
    for (let i = 0; i < 40; i++) {
      const jd = dateToJD(new Date('2025-01-01T00:00:00Z')) + i * 3.7
      const el = elongation(jd)
      expect(el).toBeGreaterThanOrEqual(0)
      expect(el).toBeLessThan(360)
    }
  })

  it('places the Sun in sidereal Makara at Makara Sankranti 2026', () => {
    // Makara Sankranti: the Sun enters sidereal Makara (rashi 9, i.e. 270°
    // sidereal) around 14 January. With Lahiri ayanamsa (~24.2°), the
    // tropical longitude at that moment is ~270 + 24.2 = 294.2°, which is
    // around 3 February in the *tropical* frame... no: the Sun reaches
    // tropical 294.2° in mid-January. Let's check the sidereal sign directly.
    const jd = dateToJD(new Date('2026-01-14T12:00:00Z'))
    const sidereal = siderealSunLongitude(jd, 'lahiri')
    // Sidereal longitude should be just past 270° (into Makara).
    expect(sidereal).toBeGreaterThan(268)
    expect(sidereal).toBeLessThan(273)
  })
})

describe('angle helpers', () => {
  it('normalises to [0, 360)', () => {
    expect(norm360(0)).toBe(0)
    expect(norm360(360)).toBe(0)
    expect(norm360(-90)).toBe(270)
    expect(norm360(450)).toBe(90)
  })
})
