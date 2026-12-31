/**
 * Regression tests for bugs found in code review.
 */

import { describe, it, expect } from 'vitest'
import { computePanchanga, computePanchangaCached, clearPanchangaCache } from './compute'
import { bestSlots } from './election'
import { jdLocalMidnight } from '../location/timezone'
import { moonriseOn, moonsetOn } from '../astro/sunrise'

const DELHI = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' }

describe('panchang cache', () => {
  it('keys on the Purnimanta setting', () => {
    clearPanchangaCache()
    const a = computePanchangaCached({ year: 2025, month: 1, day: 20, ...DELHI, purnimanta: false })
    const b = computePanchangaCached({ year: 2025, month: 1, day: 20, ...DELHI, purnimanta: true })
    expect(b.input.purnimanta).toBe(true)
    expect(a.masa.name).toBe('Pausha')
    expect(b.masa.name).toBe('Magha')
  })
})

describe('input handling', () => {
  it('falls back to the coordinates zone when the zone is unknown', () => {
    const p = computePanchanga({ year: 2027, month: 1, day: 1, ...DELHI, zone: 'Foo/Bar' })
    expect(p.zone).toBe('Asia/Kolkata')
  })

  it('rejects out-of-range input with a clear message', () => {
    expect(() => computePanchanga({ year: 2027, month: 13, day: 1, ...DELHI })).toThrow(/month/)
    expect(() => computePanchanga({ year: 2027, month: 1, day: 1, ...DELHI, latitude: 95 })).toThrow(/latitude/)
    expect(() => computePanchanga({ year: 2027, month: 1, day: 1, ...DELHI, longitude: NaN })).toThrow(/longitude/)
  })
})

describe('kshaya across the month wrap', () => {
  it('flags a lost tithi when the count wraps 30 → 1', () => {
    // 2025-02-27 Delhi touches tithis 29, 30 and 1: Amavasya never meets a sunrise.
    const p = computePanchanga({ year: 2025, month: 2, day: 27, ...DELHI })
    expect(p.tithis.map((t) => t.index)).toEqual([29, 30, 1])
    expect(p.isKshaya).toBe(true)
  })

  it('matches the days that touch three tithis across a whole year', () => {
    for (let d = 1; d <= 365; d++) {
      const p = computePanchangaCached({ year: 2025, month: 1, day: d, ...DELHI })
      expect(p.isKshaya).toBe(p.tithis.length >= 3)
    }
  })
})

describe('moonrise and moonset', () => {
  it('never come from the previous evening', () => {
    for (let d = 1; d <= 60; d++) {
      const m = jdLocalMidnight(2025, 1, d, DELHI.zone)
      const rise = moonriseOn(m, DELHI.latitude, DELHI.longitude)
      const set = moonsetOn(m, DELHI.latitude, DELHI.longitude)
      if (rise !== null) expect(rise).toBeGreaterThanOrEqual(m)
      if (set !== null) expect(set).toBeGreaterThanOrEqual(m)
    }
  })
})

describe('muhurta slots', () => {
  it('never overlap Rahu Kaal', () => {
    for (let d = 1; d <= 30; d++) {
      const p = computePanchangaCached({ year: 2026, month: 4, day: d, ...DELHI })
      const rahu = p.muhurta.find((w) => w.id === 'rahu-kaal')!
      for (const s of bestSlots('any', p, 'lahiri', null, 10)) {
        const overlap = Math.min(s.endJD, rahu.endJD) - Math.max(s.startJD, rahu.startJD)
        expect(overlap * 1440).toBeLessThan(0.01)
      }
    }
  })

  it('do not overlap one another', () => {
    for (let d = 1; d <= 10; d++) {
      const p = computePanchangaCached({ year: 2027, month: 1, day: d, ...DELHI })
      const slots = bestSlots('any', p, 'lahiri', null, 20).sort((a, b) => a.startJD - b.startJD)
      for (let i = 1; i < slots.length; i++) {
        expect((slots[i].startJD - slots[i - 1].endJD) * 1440).toBeGreaterThan(-0.01)
      }
    }
  })
})
