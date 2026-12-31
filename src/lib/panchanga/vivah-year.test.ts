/**
 * Whole-year cross-check of the wedding finder against a published
 * 2027 Hindu marriage calendar for New Delhi (Panchang Shuddhi).
 *
 * The calendar marks a day open when an admitted nakshatra runs clear of a barred yoga
 * and Vishti karana, outside Kharmas, Chaturmas and the asta of Venus or
 * Jupiter. The finder applies the same rules, so the two should agree on almost
 * every day; the few that differ sit on limb boundaries a few minutes either side.
 */

import { describe, it, expect } from 'vitest'
import { planMonth } from './yearPlan'

const PUBLISHED_OPEN = new Set(['2027-01-15', '2027-01-18', '2027-01-19', '2027-01-20', '2027-01-24', '2027-01-26', '2027-01-27', '2027-01-30', '2027-01-31', '2027-02-02', '2027-02-03', '2027-02-09', '2027-02-10', '2027-02-11', '2027-02-14', '2027-02-15', '2027-02-21', '2027-02-22', '2027-02-25', '2027-02-26', '2027-02-27', '2027-02-28', '2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04', '2027-03-09', '2027-03-10', '2027-03-14', '2027-04-18', '2027-04-19', '2027-04-21', '2027-04-23', '2027-04-24', '2027-04-25', '2027-04-26', '2027-04-27', '2027-04-28', '2027-05-04', '2027-05-07', '2027-05-09', '2027-05-13', '2027-05-14', '2027-05-15', '2027-05-16', '2027-05-17', '2027-05-18', '2027-05-19', '2027-05-20', '2027-05-21', '2027-05-22', '2027-05-23', '2027-05-24', '2027-05-25', '2027-05-30', '2027-05-31', '2027-06-01', '2027-06-05', '2027-06-09', '2027-06-10', '2027-06-11', '2027-06-12', '2027-06-13', '2027-06-15', '2027-06-16', '2027-06-17', '2027-06-19', '2027-06-20', '2027-06-21', '2027-06-26', '2027-06-27', '2027-06-28', '2027-07-01', '2027-07-07', '2027-07-08', '2027-07-09', '2027-07-11', '2027-07-12', '2027-11-10', '2027-11-11', '2027-11-15', '2027-11-16', '2027-11-20', '2027-11-21', '2027-11-23', '2027-11-24', '2027-11-25', '2027-11-26', '2027-11-29', '2027-12-02', '2027-12-07', '2027-12-08', '2027-12-09', '2027-12-12', '2027-12-13', '2027-12-14'])

const delhi = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata', ayanamsa: 'lahiri' as const }

describe('2027 wedding days vs the published calendar (New Delhi)', () => {
  const days = Array.from({ length: 12 }, (_, i) => planMonth({ year: 2027, month: i + 1, ...delhi, activity: 'marriage' })).flat()

  it('covers the whole year', () => {
    expect(days).toHaveLength(365)
  })

  it('agrees with the published calendar on at least 94% of days', () => {
    const agree = days.filter((d) => (d.cls !== 'blocked') === PUBLISHED_OPEN.has(d.iso)).length
    expect(agree / days.length).toBeGreaterThanOrEqual(0.94)
  })

  it('opens at least 90% of the days the published calendar opens', () => {
    const publishedOpen = days.filter((d) => PUBLISHED_OPEN.has(d.iso))
    const ours = publishedOpen.filter((d) => d.cls !== 'blocked')
    expect(ours.length / publishedOpen.length).toBeGreaterThanOrEqual(0.9)
  })

  it('blocks every day of Kharmas and the Sun-in-Kanya month', () => {
    const jan = days.filter((d) => d.iso >= '2027-01-01' && d.iso <= '2027-01-13')
    expect(jan.every((d) => d.cls === 'blocked')).toBe(true)
    const sep = days.filter((d) => d.iso >= '2027-09-20' && d.iso <= '2027-10-10')
    expect(sep.every((d) => d.cls === 'blocked')).toBe(true)
  })
})
