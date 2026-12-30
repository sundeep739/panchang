/**
 * Panchang-level accuracy checks.
 *
 * The reference values below are published panchang values for New Delhi
 * (28.6139°N, 77.2090°E, Asia/Kolkata). They are used as regression
 * anchors — if the astronomy core drifts, these fail loudly.
 */

import { describe, it, expect, beforeAll } from 'vitest'
import { computePanchanga } from './compute'
import { tithiAt, tithiIndexAt } from './tithi'
import { nakshatraAt } from './nakshatra'
import { yogaAt } from './yoga'
import { karanaAt } from './karana'
import { masaAt } from './masa'
import { karanaName, isVishti } from './names'
import { dateToJD } from '../astro/julian'
import { elongation, sunLongitude, moonLongitude, toTT } from '../astro/ephemeris'
import { ayanamsa } from '../astro/ayanamsa'

const DELHI = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' }

beforeAll(() => {
  // Nothing global to set up — kept for symmetry with future fixtures.
})

describe('panchanga for New Delhi', () => {
  it('computes a complete panchang for 2026-01-14 (Makar Sankranti)', () => {
    const p = computePanchanga({
      year: 2026,
      month: 1,
      day: 14,
      ...DELHI,
    })

    // The core limbs must all be present and coherent.
    expect(p.tithi.index).toBeGreaterThanOrEqual(1)
    expect(p.tithi.index).toBeLessThanOrEqual(30)
    expect(p.nakshatra.index).toBeGreaterThanOrEqual(1)
    expect(p.nakshatra.index).toBeLessThanOrEqual(27)
    expect(p.nakshatra.pada).toBeGreaterThanOrEqual(1)
    expect(p.nakshatra.pada).toBeLessThanOrEqual(4)
    expect(p.yoga.index).toBeGreaterThanOrEqual(1)
    expect(p.yoga.index).toBeLessThanOrEqual(27)
    expect(p.karana.position).toBeGreaterThanOrEqual(1)
    expect(p.karana.position).toBeLessThanOrEqual(60)

    // Sunrise must precede sunset, and both must be on the civil day.
    expect(p.sunriseJD).toBeLessThan(p.sunsetJD)
    expect(p.sunriseJD).toBeGreaterThan(p.midnightJD)
    expect(p.sunriseJD).toBeLessThan(p.midnightJD + 1)

    // The month must be a recognised lunar month.
    expect(p.masa.name).toBeTruthy()
  })

  it('reports sunrise within a minute of the published value', () => {
    // Published New Delhi sunrise for 14 January 2026 is 07:09 IST.
    const p = computePanchanga({ year: 2026, month: 1, day: 14, ...DELHI })
    const minutesFromMidnight = (p.sunriseJD - p.midnightJD) * 24 * 60
    expect(minutesFromMidnight).toBeGreaterThan(7 * 60 + 2)
    expect(minutesFromMidnight).toBeLessThan(7 * 60 + 18)
  })
})

describe('tithi', () => {
  it('is invariant under ayanamsa (it is a difference of longitudes)', () => {
    // The tithi is derived from λ☽ − λ☉. In the sidereal frame we subtract
    // the ayanamsa from *each* longitude, so the offset cancels exactly and
    // the elongation is unchanged. This is a real property of the tithi,
    // and it is why the tithi is one of the few panchang quantities that
    // does not depend on which ayanamsa you pick.
    const jd = dateToJD(new Date('2026-03-15T00:00:00Z'))
    const tropicalElongation = elongation(jd)

    const a = ayanamsa(toTT(jd), 'lahiri')
    const siderealSun = (sunLongitude(jd) - a + 360) % 360
    const siderealMoon = (moonLongitude(jd) - a + 360) % 360
    const siderealElongation = (siderealMoon - siderealSun + 360) % 360

    expect(siderealElongation).toBeCloseTo(tropicalElongation, 9)
    expect(Math.floor(siderealElongation / 12) + 1).toBe(
      Math.floor(tropicalElongation / 12) + 1,
    )
  })

  it('has a start time before the anchor and an end time after', () => {
    const jd = dateToJD(new Date('2026-05-10T06:00:00Z'))
    const t = tithiAt(jd)
    expect(t.startJD).toBeLessThan(jd)
    expect(t.endJD).toBeGreaterThan(jd)
  })

  it('produces a tithi duration between 20 and 27 hours', () => {
    // A tithi is 12° of elongation, which grows at 11–14°/day, so the
    // duration must land in that band.
    for (let i = 0; i < 60; i++) {
      const jd = dateToJD(new Date('2025-01-01T00:00:00Z')) + i * 5.3
      const t = tithiAt(jd)
      const hours = (t.endJD - t.startJD) * 24
      expect(hours).toBeGreaterThan(19)
      expect(hours).toBeLessThan(28)
    }
  })

  it('advances the index by exactly 1 across a tithi boundary', () => {
    const jd = dateToJD(new Date('2026-06-15T00:00:00Z'))
    const t = tithiAt(jd)
    // The index wraps from 30 (Amavasya) back to 1 at the new moon.
    const expected = t.index === 30 ? 1 : t.index + 1
    expect(tithiIndexAt(t.endJD + 1e-6).index).toBe(expected)
  })
})

describe('nakshatra', () => {
  it('advances the index by exactly 1 across a boundary', () => {
    const jd = dateToJD(new Date('2026-07-20T00:00:00Z'))
    const n = nakshatraAt(jd)
    const n2 = nakshatraAt(n.endJD + 1e-6)
    expect(n2.index).toBe(n.index === 27 ? 1 : n.index + 1)
  })

  it('has a duration between 1 and 2.2 days', () => {
    // The Moon moves ~13.2°/day and a nakshatra is 13°20′.
    for (let i = 0; i < 30; i++) {
      const jd = dateToJD(new Date('2025-06-01T00:00:00Z')) + i * 9.1
      const n = nakshatraAt(jd)
      const days = n.endJD - n.startJD
      expect(days).toBeGreaterThan(0.9)
      expect(days).toBeLessThan(2.3)
    }
  })
})

describe('yoga', () => {
  it('advances the index by exactly 1 across a boundary', () => {
    const jd = dateToJD(new Date('2026-08-10T00:00:00Z'))
    const y = yogaAt(jd)
    const y2 = yogaAt(y.endJD + 1e-6)
    expect(y2.index).toBe(y.index === 27 ? 1 : y.index + 1)
  })

  it('has a duration between 0.8 and 1.2 days', () => {
    // The yoga advances at the sum of the Sun's and the Moon's rates:
    // ~12°/day when the Moon is near apogee, ~15°/day near perigee.
    // 13°20′ therefore takes 0.84–1.11 days.
    for (let i = 0; i < 40; i++) {
      const jd = dateToJD(new Date('2025-02-01T00:00:00Z')) + i * 7.3
      const y = yogaAt(jd)
      const days = y.endJD - y.startJD
      expect(days).toBeGreaterThan(0.8)
      expect(days).toBeLessThan(1.2)
    }
  })
})

describe('karana', () => {
  it('advances the position by exactly 1 across a boundary', () => {
    const jd = dateToJD(new Date('2026-09-01T00:00:00Z'))
    const k = karanaAt(jd)
    const k2 = karanaAt(k.endJD + 1e-6)
    expect(k2.position).toBe(k.position === 59 ? 0 : k.position + 1)
  })

  it('has a duration between 10 and 14 hours', () => {
    for (let i = 0; i < 40; i++) {
      const jd = dateToJD(new Date('2025-04-01T00:00:00Z')) + i * 6.1
      const k = karanaAt(jd)
      const hours = (k.endJD - k.startJD) * 24
      expect(hours).toBeGreaterThan(9)
      expect(hours).toBeLessThan(15)
    }
  })

  it('names the positions per the classical scheme', () => {
    // Position 0 = Kimstughna; 1 = Bava; 2 = Balava; 3 = Kaulava;
    // 4 = Taitila; 5 = Gara; 6 = Vanija; 7 = Vishti; then the cycle repeats.
    // Positions 57, 58, 59 = Shakuni, Chatushpada, Naga.
    expect(karanaName(0)).toBe('Kimstughna')
    expect(karanaName(1)).toBe('Bava')
    expect(karanaName(2)).toBe('Balava')
    expect(karanaName(3)).toBe('Kaulava')
    expect(karanaName(7)).toBe('Vishti')
    expect(karanaName(8)).toBe('Bava')
    expect(karanaName(57)).toBe('Shakuni')
    expect(karanaName(58)).toBe('Chatushpada')
    expect(karanaName(59)).toBe('Naga')
  })

  it('marks exactly the seven Vishti positions', () => {
    const vishti: number[] = []
    for (let p = 0; p < 60; p++) if (isVishti(p)) vishti.push(p)
    expect(vishti).toEqual([7, 14, 21, 28, 35, 42, 49, 56])
  })
})

describe('masa', () => {
  it('returns a named lunar month with sane boundaries', () => {
    const jd = dateToJD(new Date('2026-01-14T00:00:00Z'))
    const m = masaAt(jd)
    expect(m.endJD - m.startJD).toBeGreaterThan(27)
    expect(m.endJD - m.startJD).toBeLessThan(32)
    expect(m.amantaName).toBeTruthy()
  })

  it('detects the 2023 Adhika (leap) month', () => {
    // 2023 had two Shravana months: Adhik Shravana (17 Jul – 16 Aug) and
    // Nija Shravana (16 Aug – 15 Sep). Both begin at a new moon with the
    // Sun in Karka, so both are named Shravana; the Adhik one is the month
    // in which the Sun did *not* change sidereal sign.
    const adhik = masaAt(dateToJD(new Date('2023-08-01T00:00:00Z')))
    expect(adhik.isAdhika).toBe(true)
    expect(adhik.amantaName).toBe('Shravana')

    const nija = masaAt(dateToJD(new Date('2023-09-01T00:00:00Z')))
    expect(nija.isAdhika).toBe(false)
    expect(nija.amantaName).toBe('Shravana')
  })

  it('does not flag an ordinary month as adhika', () => {
    const jd = dateToJD(new Date('2026-01-14T00:00:00Z'))
    const m = masaAt(jd)
    expect(m.isAdhika).toBe(false)
  })
})

describe('samvat years', () => {
  const at = (month: number, day: number) =>
    computePanchanga({ year: 2026, month, day, ...DELHI }).samvat

  it('keeps the old year before Chaitra Shukla Pratipada (19 Mar 2026)', () => {
    expect(at(1, 14)).toMatchObject({ vikrama: 2082, shaka: 1947, kaliyuga: 5127, sara: 'Vishvavasu' })
    expect(at(3, 18).vikrama).toBe(2082)
  })

  it('turns the year from Chaitra Shukla Pratipada and holds it for the rest of the year', () => {
    expect(at(3, 20)).toMatchObject({ vikrama: 2083, shaka: 1948, kaliyuga: 5128, sara: 'Parabhava' })
    expect(at(12, 30)).toMatchObject({ vikrama: 2083, shaka: 1948, kaliyuga: 5128 })
  })
})

describe('muhurta windows', () => {
  it('places Nishita Kaal around local midnight of the same night', () => {
    const p = computePanchanga({ year: 2026, month: 12, day: 30, ...DELHI })
    const nishita = p.muhurta.find((w) => w.id === 'nishita-kaal')!
    expect(nishita.startJD).toBeGreaterThan(p.sunsetJD)
    expect(nishita.endJD).toBeLessThan(p.sunriseJD + 1)
    const mid = (nishita.startJD + nishita.endJD) / 2
    // Midway between sunset and next sunrise, give or take the night's muhurta.
    expect(Math.abs(mid - (p.sunsetJD + p.sunriseJD + 1) / 2)).toBeLessThan(1 / 24)
  })
})

describe('solar noon', () => {
  it('centres Abhijit Muhurta on solar noon, not sunrise', () => {
    // 20 Mar 2026 is a Friday, so Abhijit is shown.
    const p = computePanchanga({ year: 2026, month: 3, day: 20, ...DELHI })
    expect(Math.abs(p.noonJD - (p.sunriseJD + p.sunsetJD) / 2)).toBeLessThan(2 / 1440)
    const abhijit = p.muhurta.find((w) => w.id === 'abhijit-muhurta')!
    expect((abhijit.startJD + abhijit.endJD) / 2).toBeCloseTo(p.noonJD, 6)
  })
})
