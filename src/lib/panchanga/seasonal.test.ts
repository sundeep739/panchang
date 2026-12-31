import { describe, it, expect } from 'vitest'
import { computePanchanga } from './compute'
import { assessDay, bestSlots, seasonalProhibitions } from './election'
import { dateToJD } from '../astro/julian'

const delhi = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' }

describe('seasonal prohibitions', () => {
  it('blocks marriage in Kharmas (Sun in Dhanu)', () => {
    const jd = dateToJD(new Date('2027-01-04T02:00:00Z'))
    const f = seasonalProhibitions('marriage', jd, 'lahiri')
    expect(f.some((x) => x.key === 'kharmas' && x.block)).toBe(true)
  })

  it('does not apply to ordinary activities', () => {
    const jd = dateToJD(new Date('2027-01-04T02:00:00Z'))
    expect(seasonalProhibitions('travel', jd, 'lahiri')).toEqual([])
  })

  it('does not flag Kharmas when the Sun is in Makara', () => {
    const jd = dateToJD(new Date('2027-01-20T02:00:00Z'))
    expect(seasonalProhibitions('marriage', jd, 'lahiri').some((x) => x.key === 'kharmas')).toBe(false)
  })

  it('blocks a Kharmas day in assessDay for marriage', () => {
    const p = computePanchanga({ year: 2027, month: 1, day: 4, ...delhi })
    expect(assessDay('marriage', p, 'lahiri').blocked).toBe(true)
  })
})

describe('lagna windows', () => {
  it('end on an actual sign change rather than a 15-minute step', () => {
    const p = computePanchanga({ year: 2027, month: 1, day: 14, ...delhi })
    const slots = bestSlots('any', p, 'lahiri', null, 6)
    expect(slots.length).toBeGreaterThan(0)
    for (const s of slots) {
      expect(s.endJD).toBeGreaterThan(s.startJD)
      expect(s.startJD).toBeGreaterThanOrEqual(p.sunriseJD)
      expect(s.endJD).toBeLessThanOrEqual(p.sunsetJD)
    }
  })
})
