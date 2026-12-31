import { describe, it, expect } from 'vitest'
import { tropicalAscendant, siderealAscendant } from '../astro/ascendant'
import { dateToJD } from '../astro/julian'
import { tithiClass, taraOf, chandraBala, taraBala, NAKSHATRA_CLASS, bestSlots, assessDay } from './election'
import { computePanchanga } from './compute'

describe('ascendant', () => {
  it('is periodic over a sidereal day', () => {
    // The ascendant must return to the same point after one sidereal day.
    const jd = dateToJD(new Date('2000-01-01T12:00:00Z'))
    const a1 = tropicalAscendant(jd, 51.4772, 0)
    const a2 = tropicalAscendant(jd + 0.9972696, 51.4772, 0)
    const d = Math.abs(((a2 - a1 + 540) % 360) - 180)
    expect(d).toBeLessThan(0.05)
  })

  it('has the Sun rising near the ascendant at sunrise', () => {
    // New Delhi, 2026-03-21: Sun at ~0° Aries (tropical) rises, so ASC ≈ Sun.
    const p = computePanchanga({ year: 2026, month: 3, day: 21, latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' })
    const asc = tropicalAscendant(p.sunriseJD, 28.6139, 77.209)
    const diff = Math.abs(((asc + 540) % 360) - 180)
    expect(diff).toBeLessThan(3) // rising Sun at the equinox: ASC within a few degrees of 0° Aries
  })

  it('advances through all 12 signs in a day', () => {
    const jd = dateToJD(new Date('2026-06-01T00:00:00Z'))
    const seen = new Set<number>()
    for (let i = 0; i < 96; i++) {
      seen.add(Math.floor(siderealAscendant(jd + i / 96, 28.6139, 77.209) / 30))
    }
    expect(seen.size).toBe(12)
  })
})

describe('classification', () => {
  it('groups tithis into Nanda/Bhadra/Jaya/Rikta/Purna', () => {
    expect(tithiClass(1)).toBe('nanda')
    expect(tithiClass(4)).toBe('rikta')
    expect(tithiClass(9)).toBe('rikta')
    expect(tithiClass(14)).toBe('rikta')
    expect(tithiClass(15)).toBe('purna')
  })

  it('classifies the textbook examples', () => {
    expect(NAKSHATRA_CLASS[3]).toBe('dhruva') // Rohini
    expect(NAKSHATRA_CLASS[21]).toBe('chara') // Shravana
    expect(NAKSHATRA_CLASS[26]).toBe('mridu') // Revati
    expect(NAKSHATRA_CLASS[7]).toBe('kshipra') // Pushya
  })
})

describe('tara and chandra bala', () => {
  it('counts taras inclusively from the janma nakshatra', () => {
    expect(taraOf(1, 1)).toBe(0) // Janma
    expect(taraOf(1, 2)).toBe(1) // Sampat
    expect(taraOf(1, 3)).toBe(2) // Vipat
    expect(taraOf(1, 10)).toBe(0) // 10th = Janma again
    expect(taraOf(26, 1)).toBe(2) // Uttara Bhadrapada -> Ashwini wraps: count 3 = Vipat
  })

  it('flags Vipat, Pratyari and Vadha as unfavourable', () => {
    expect(taraBala(1, 3).key).toBe('taraBad') // Vipat
    expect(taraBala(1, 5).key).toBe('taraBad') // Pratyari
    expect(taraBala(1, 7).key).toBe('taraBad') // Vadha
    expect(taraBala(1, 2).key).toBe('taraGood') // Sampat
    expect(taraBala(1, 4).key).toBe('taraGood') // Kshema
  })

  it('applies chandra bala houses 1,3,6,7,10,11', () => {
    expect(chandraBala(0, 0).key).toBe('chandraGood') // 1st
    expect(chandraBala(0, 1).key).toBe('chandraBad') // 2nd
    expect(chandraBala(0, 5).key).toBe('chandraGood') // 6th
    expect(chandraBala(0, 7).key).toBe('chandraBad') // 8th
    expect(chandraBala(0, 10).key).toBe('chandraGood') // 11th
  })
})

describe('day and slot assessment', () => {
  const p = computePanchanga({ year: 2026, month: 12, day: 30, latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' })

  it('produces findings and never returns blocked slots', () => {
    const v = assessDay('marriage', p, 'lahiri', null)
    expect(v.findings.length).toBeGreaterThan(3)
    const slots = bestSlots('any', p, 'lahiri', null, 5)
    for (const s of slots) {
      expect(s.verdict.blocked).toBe(false)
      expect(s.endJD).toBeGreaterThan(s.startJD)
      expect(s.startJD).toBeGreaterThanOrEqual(p.sunriseJD)
    }
  })

  it('adds tara and chandra findings when birth data is given', () => {
    const v = assessDay('any', p, 'lahiri', { nakshatra: 1, rashi: 0 })
    const keys = v.findings.map((f) => f.key)
    expect(keys.some((k) => k === 'taraGood' || k === 'taraBad')).toBe(true)
    expect(keys.some((k) => k === 'chandraGood' || k === 'chandraBad')).toBe(true)
  })
})
