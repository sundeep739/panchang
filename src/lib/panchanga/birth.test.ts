import { describe, expect, it } from 'vitest'
import { birthMoon } from './birth'
import { nakshatraIndexAt } from './nakshatra'
import { jdLocalTime } from '../location/timezone'

describe('birthMoon', () => {
  it('agrees with the nakshatra engine at the same instant', () => {
    const b = birthMoon({ year: 1990, month: 5, day: 17, hour: 6, minute: 30, zone: 'Asia/Kolkata' })
    const jd = jdLocalTime(1990, 5, 17, 6, 30, 0, 'Asia/Kolkata')
    const ref = nakshatraIndexAt(jd)
    expect(b.nakshatra).toBe(ref.index)
    expect(b.pada).toBe(ref.pada)
    expect(b.rashi).toBe(Math.floor(ref.longitude / 30))
  })

  it('keeps rashi consistent with nakshatra (9 padas per sign)', () => {
    const b = birthMoon({ year: 2001, month: 11, day: 3, hour: 23, minute: 10, zone: 'Asia/Kolkata' })
    const padaNo = (b.nakshatra - 1) * 4 + b.pada
    expect(Math.floor((padaNo - 1) / 9)).toBe(b.rashi)
  })

  it('depends on the zone: same wall-clock time, different instant', () => {
    const a = birthMoon({ year: 2010, month: 1, day: 15, hour: 12, minute: 0, zone: 'Asia/Kolkata' })
    const b = birthMoon({ year: 2010, month: 1, day: 15, hour: 12, minute: 0, zone: 'America/New_York' })
    expect(a.longitude).not.toBeCloseTo(b.longitude, 1)
  })

  it('flags times near a boundary', () => {
    const base = birthMoon({ year: 1995, month: 8, day: 2, hour: 10, minute: 0, zone: 'Asia/Kolkata' })
    expect(typeof base.nearBoundary).toBe('boolean')
    expect(base.minutesToBoundary).toBeGreaterThan(0)
  })
})
