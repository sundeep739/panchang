/**
 * Edge cases: extreme latitudes, the Southern Hemisphere, and the poles.
 *
 * A panchang tool is used everywhere, so it must not fall over in Reykjavik
 * or Anchorage — or, worse, silently produce nonsense.
 */

import { describe, it, expect } from 'vitest'
import { computePanchanga } from './compute'
import { festivalsFor, sankrantiJD } from './festivals'
import { sunRashiAt } from './masa'
import { dateToJD } from '../astro/julian'
import { toZone } from '../location/timezone'

describe('extreme latitudes', () => {
  it('handles the Arctic Circle in midwinter (polar night)', () => {
    // Tromsø, 69.65°N — the Sun does not rise in late December.
    const p = computePanchanga({
      year: 2026,
      month: 12,
      day: 21,
      latitude: 69.6492,
      longitude: 18.9553,
      zone: 'Europe/Oslo',
    })
    // It must still produce a coherent panchang rather than throwing.
    expect(p.tithi.index).toBeGreaterThanOrEqual(1)
    expect(p.tithi.index).toBeLessThanOrEqual(30)
    expect(p.nakshatra.index).toBeGreaterThanOrEqual(1)
    expect(p.nakshatra.index).toBeLessThanOrEqual(27)
    expect(p.sunriseJD).toBeLessThan(p.sunsetJD)
  })

  it('handles the Antarctic in midsummer (polar day)', () => {
    // McMurdo, 77.85°S — the Sun does not set in late December.
    const p = computePanchanga({
      year: 2026,
      month: 12,
      day: 21,
      latitude: -77.8419,
      longitude: 166.6863,
      zone: 'Pacific/Auckland',
    })
    expect(p.tithi.index).toBeGreaterThanOrEqual(1)
    expect(p.tithi.index).toBeLessThanOrEqual(30)
    expect(p.yoga.index).toBeGreaterThanOrEqual(1)
    expect(p.yoga.index).toBeLessThanOrEqual(27)
  })

  it('handles a Southern Hemisphere location', () => {
    // Sydney — the seasons are inverted relative to the north.
    const p = computePanchanga({
      year: 2026,
      month: 1,
      day: 14,
      latitude: -33.86785,
      longitude: 151.20732,
      zone: 'Australia/Sydney',
    })
    expect(p.sunriseJD).toBeLessThan(p.sunsetJD)
    // January is summer in Sydney, so the Sun is in a sidereal sign near
    // Dhanu (the Sagittarius-equivalent in the sidereal zodiac).
    expect(p.sunRashi).toBeGreaterThanOrEqual(8)
    expect(p.sunRashi).toBeLessThanOrEqual(9)
  })
})

describe('hemisphere and season sanity', () => {
  it('the Sun enters sidereal Mesha at Mesha Sankranti', () => {
    // Find the exact instant of the ingress rather than guessing a date —
    // the ingress falls at a specific moment, and the whole day either
    // side belongs to a different sign.
    const searchFrom = dateToJD(new Date('2026-04-01T00:00:00Z'))
    const ingress = sankrantiJD(0, searchFrom, 'lahiri')
    expect(ingress).not.toBeNull()

    // At the ingress the sidereal sign is Mesha (0)...
    expect(sunRashiAt(ingress!, 'lahiri')).toBe(0)
    // ...and a moment earlier it was still Meena (11).
    expect(sunRashiAt(ingress! - 0.01, 'lahiri')).toBe(11)

    // The ingress falls in mid-April.
    const dt = toZone(ingress!, 'Asia/Kolkata')
    expect(dt.month).toBe(4)
    expect(dt.day).toBeGreaterThanOrEqual(12)
    expect(dt.day).toBeLessThanOrEqual(15)
  })

  it('the Sun enters sidereal Karka at Karka Sankranti', () => {
    const searchFrom = dateToJD(new Date('2026-07-01T00:00:00Z'))
    const ingress = sankrantiJD(3, searchFrom, 'lahiri')
    expect(ingress).not.toBeNull()
    expect(sunRashiAt(ingress!, 'lahiri')).toBe(3)
    expect(sunRashiAt(ingress! - 0.01, 'lahiri')).toBe(2)

    const dt = toZone(ingress!, 'Asia/Kolkata')
    expect(dt.month).toBe(7)
  })

  it('the Sun enters sidereal Makara at Makara Sankranti', () => {
    const searchFrom = dateToJD(new Date('2026-01-01T00:00:00Z'))
    const ingress = sankrantiJD(9, searchFrom, 'lahiri')
    expect(ingress).not.toBeNull()
    expect(sunRashiAt(ingress!, 'lahiri')).toBe(9)

    const dt = toZone(ingress!, 'Asia/Kolkata')
    expect(dt.month).toBe(1)
    expect(dt.day).toBe(14)
  })
})

describe('festival engine at extreme latitudes', () => {
  it('does not throw for a polar location', () => {
    const festivals = festivalsFor({
      year: 2026,
      month: 12,
      day: 25,
      latitude: 78.2232,
      longitude: 15.6469,
      zone: 'Arctic/Longyearbyen',
    })
    expect(Array.isArray(festivals)).toBe(true)
  })
})

describe('date rollover', () => {
  it('handles the first and last day of a year', () => {
    for (const [y, m, d] of [
      [2026, 1, 1],
      [2026, 12, 31],
      [2024, 2, 29],
      [2027, 3, 1],
    ] as const) {
      const p = computePanchanga({
        year: y,
        month: m,
        day: d,
        latitude: 28.6139,
        longitude: 77.209,
        zone: 'Asia/Kolkata',
      })
      expect(p.tithi.index).toBeGreaterThanOrEqual(1)
      expect(p.tithi.index).toBeLessThanOrEqual(30)
      expect(p.sunriseJD).toBeGreaterThan(p.midnightJD)
      expect(p.sunriseJD).toBeLessThan(p.midnightJD + 1)
    }
  })
})

describe('DST transitions', () => {
  it('handles a spring-forward date without a duplicated or missing sunrise', () => {
    // US DST began 10 March 2026.
    const p = computePanchanga({
      year: 2026,
      month: 3,
      day: 10,
      latitude: 40.71427,
      longitude: -74.00597,
      zone: 'America/New_York',
    })
    expect(p.sunriseJD).toBeLessThan(p.sunsetJD)
    expect(p.sunsetJD - p.sunriseJD).toBeGreaterThan(0.3)
    expect(p.sunsetJD - p.sunriseJD).toBeLessThan(0.5)
  })

  it('handles a fall-back date', () => {
    // US DST ended 1 November 2026.
    const p = computePanchanga({
      year: 2026,
      month: 11,
      day: 1,
      latitude: 40.71427,
      longitude: -74.00597,
      zone: 'America/New_York',
    })
    expect(p.sunriseJD).toBeLessThan(p.sunsetJD)
  })
})
