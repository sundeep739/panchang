import { describe, it, expect } from 'vitest'
import { computePanchanga } from './compute'
import { nowStatus, formatCountdown } from './now'

const DELHI = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' }
const p = computePanchanga({ year: 2026, month: 12, day: 30, ...DELHI })
const minute = 1 / 1440

describe('nowStatus', () => {
  it('reports the window containing the instant and what comes next', () => {
    const rahu = p.muhurta.find((w) => w.id === 'rahu-kaal')!
    const s = nowStatus(p, rahu.startJD + 5 * minute)
    expect(s.inDay).toBe(true)
    expect(s.active.map((w) => w.id)).toEqual(['rahu-kaal'])
    expect(s.nextAuspicious?.id).toBe('vijaya-muhurta')
    expect(s.nextInauspicious).toBeNull()
  })

  it('is outside the day before sunrise', () => {
    expect(nowStatus(p, p.sunriseJD - 3 / 24).inDay).toBe(false)
  })
})

describe('formatCountdown', () => {
  it('formats minutes, hours and days', () => {
    expect(formatCountdown(0, 12 * minute)).toBe('in 12m')
    expect(formatCountdown(0, 135 * minute)).toBe('in 2h 15m')
    expect(formatCountdown(0, 2)).toBe('in 2 days')
    expect(formatCountdown(1, 0)).toBe('now')
  })
})
