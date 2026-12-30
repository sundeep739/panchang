/**
 * Festival validation against published dates.
 *
 * The fixture list records the festivals each published panchang states for
 * a given date. These are the dates users compare against, so they are the
 * tests that matter for the festival engine.
 */

import { describe, it, expect } from 'vitest'
import { festivalsFor } from './index'
import { computePanchanga } from '../compute'

const DELHI = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' }
const BENGALURU = { latitude: 12.9716, longitude: 77.5946, zone: 'Asia/Kolkata' }

function ids(
  year: number,
  month: number,
  day: number,
  loc: { latitude: number; longitude: number; zone: string },
): string[] {
  return festivalsFor({ year, month, day, ...loc }).map((f) => f.id)
}

describe('festival dates from published panchangs', () => {
  it('Makar Sankranti — New Delhi 2025-01-14', () => {
    expect(ids(2025, 1, 14, DELHI)).toContain('makara_sankranti')
    expect(ids(2025, 1, 14, DELHI)).toContain('pongal')
  })

  it('Makar Sankranti — Bengaluru 2026-01-14', () => {
    expect(ids(2026, 1, 14, BENGALURU)).toContain('makara_sankranti')
    expect(ids(2026, 1, 14, BENGALURU)).toContain('pongal')
  })

  it('Diwali — New Delhi 2024-10-31', () => {
    const f = ids(2024, 10, 31, DELHI)
    expect(f).toContain('diwali')
    expect(f).toContain('naraka_chaturdashi')
  })

  it('Diwali — Mumbai 2024-10-31', () => {
    const f = ids(2024, 10, 31, { latitude: 19.076, longitude: 72.8777, zone: 'Asia/Kolkata' })
    expect(f).toContain('diwali')
    expect(f).toContain('naraka_chaturdashi')
  })

  it('Krishna Janmashtami — New Delhi 2024-08-26', () => {
    expect(ids(2024, 8, 26, DELHI)).toContain('janmashtami')
  })

  it('Krishna Janmashtami — Bengaluru 2024-08-26', () => {
    expect(ids(2024, 8, 26, BENGALURU)).toContain('janmashtami')
  })

  it('Krishna Janmashtami — Thiruvananthapuram 2024-08-26', () => {
    expect(
      ids(2024, 8, 26, { latitude: 8.5241, longitude: 76.9366, zone: 'Asia/Kolkata' }),
    ).toContain('janmashtami')
  })

  it('Holika Dahan — Bengaluru 2025-03-13', () => {
    expect(ids(2025, 3, 13, BENGALURU)).toContain('holika_dahan')
  })
})

describe('festival engine sanity', () => {
  it('produces the same festival set for a cached and uncached computation', () => {
    const input = { year: 2025, month: 1, day: 14, ...DELHI }
    const a = festivalsFor(input).map((f) => f.id).sort()
    const b = festivalsFor(input, computePanchanga(input)).map((f) => f.id).sort()
    expect(a).toEqual(b)
  })

  it('does not fire two sankranti festivals on the same day', () => {
    for (let m = 1; m <= 12; m++) {
      const f = ids(2025, m, 15, DELHI)
      const sankrantis = f.filter((id) => id.endsWith('_sankranti'))
      expect(sankrantis.length).toBeLessThanOrEqual(1)
    }
  })

  it('finds exactly one Makar Sankranti in January 2025', () => {
    let count = 0
    for (let d = 1; d <= 31; d++) {
      if (ids(2025, 1, d, DELHI).includes('makara_sankranti')) count++
    }
    expect(count).toBe(1)
  })

  it('finds the monthly observance Ekadashi on a day whose tithi is Ekadashi', () => {
    // 14 January 2026 carries Krishna Ekadashi at sunrise (the Drik
    // fixture for Bengaluru records exactly that tithi).
    const f = ids(2026, 1, 14, DELHI)
    expect(f).toContain('ekadashi')
  })

  it('finds the Amavasya observance on the Diwali day', () => {
    // Diwali's Amavasya pervades the evening (Pradosha), so the Amavasya
    // observance fires on this day even though the sunrise tithi is
    // Chaturdashi — this is the classic case where the two differ.
    const f = ids(2024, 10, 31, DELHI)
    expect(f).toContain('amavasya')
    expect(f).toContain('diwali')
  })
})

describe('one day per festival', () => {
  const D = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' }
  const daysWith = (id: string, year: number, month: number, from: number, to: number) => {
    const out: number[] = []
    for (let day = from; day <= to; day++) {
      if (festivalsFor({ year, month, day, ...D }).some((f) => f.id === id)) out.push(day)
    }
    return out
  }

  it('places Maha Shivaratri in Phalguna (Purnimanta), once', () => {
    expect(daysWith('maha_shivaratri', 2025, 2, 24, 28)).toEqual([26])
    expect(daysWith('maha_shivaratri', 2027, 3, 4, 8)).toEqual([6])
    // Not a month early, in Magha.
    expect(daysWith('maha_shivaratri', 2027, 2, 2, 5)).toEqual([])
  })

  it('does not fire a window festival on two consecutive days', () => {
    expect(daysWith('diwali', 2025, 10, 18, 22)).toEqual([20])
    expect(daysWith('dhanteras', 2026, 11, 4, 8)).toEqual([6])
  })
})
