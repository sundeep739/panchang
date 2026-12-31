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
    // 14 January 2026 carries Krishna Ekadashi at sunrise (the published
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

describe('Raksha Bandhan and Bhadra', () => {
  const D = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' }
  const rakhiDays = (year: number, month: number, from: number, to: number) => {
    const out: number[] = []
    for (let day = from; day <= to; day++) {
      if (festivalsFor({ year, month, day, ...D }).some((f) => f.id === 'rakhi')) out.push(day)
    }
    return out
  }

  it('fires on exactly one day, and names the Bhadra-free window', () => {
    expect(rakhiDays(2026, 8, 24, 30)).toEqual([27])
    const note = festivalsFor({ year: 2026, month: 8, day: 27, ...D }).find((f) => f.id === 'rakhi')?.note
    expect(note).toContain('Bhadra-free window')
    expect(note).toContain('21:32')
  })

  it('picks the day whose afternoon is Bhadra-free', () => {
    expect(rakhiDays(2025, 8, 6, 11)).toEqual([9])
    expect(rakhiDays(2024, 8, 17, 21)).toEqual([19])
  })
})

describe('added festivals', () => {
  const D = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' }
  const on = (y: number, m: number, d: number) => festivalsFor({ year: y, month: m, day: d, ...D }).map((f) => f.id)

  it('places the Makar Sankranti run in order: Bhogi, Sankranti, Mattu Pongal', () => {
    expect(on(2027, 1, 13)).toContain('bhogi')
    expect(on(2027, 1, 14)).toContain('makara_sankranti')
    expect(on(2027, 1, 15)).toContain('mattu_pongal')
  })

  it('places the autumn festivals', () => {
    expect(on(2026, 9, 17)).toContain('vishwakarma_puja')
    expect(on(2026, 10, 19)).toContain('durga_ashtami')
    expect(on(2026, 10, 20)).toContain('maha_navami')
    expect(on(2026, 11, 10)).toContain('bali_pratipada')
    expect(on(2026, 11, 15)).toContain('chhath_puja')
    expect(on(2026, 11, 24)).toContain('guru_nanak_jayanti')
  })

  it('places the Jayanti observances', () => {
    expect(on(2026, 3, 31)).toContain('mahavir_jayanti')
    expect(on(2026, 4, 19)).toContain('parashurama_jayanti')
    expect(on(2026, 4, 21)).toContain('shankaracharya_jayanti')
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
