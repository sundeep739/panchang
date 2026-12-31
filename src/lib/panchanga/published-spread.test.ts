/**
 * Spread-of-the-year cross-check against a published panchang (New Delhi, IST).
 * Values transcribed from published day pages for 10 dates across
 * seasons. Times are minutes past local midnight; a value past 24:00 is next day.
 */
import { describe, it, expect } from 'vitest'
import { computePanchanga } from './compute'
import { toZone } from '../location/timezone'

const hm = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5))

interface Row {
  date: [number, number, number]
  sunrise: string
  sunset: string
  tithi: [string, string]
  /** null where the source prints "Full Night" — the limb outlasts the Hindu day, so no end time is compared. */
  nakshatra: [string, string | null]
  yoga: [string, string]
  karana: [string, string]
}

// Times past midnight of the next day are written as 24:xx / 25:xx.
const ROWS: Row[] = [
  { date: [2026, 3, 1], sunrise: '06:46', sunset: '18:21', tithi: ['Trayodashi', '19:09'], nakshatra: ['Pushya', '08:34'], yoga: ['Shobhana', '14:33'], karana: ['Kaulava', '07:54'] },
  { date: [2026, 3, 21], sunrise: '06:24', sunset: '18:33', tithi: ['Tritiya', '23:56'], nakshatra: ['Ashwini', '24:37'], yoga: ['Indra', '19:01'], karana: ['Taitila', '13:14'] },
  { date: [2026, 4, 14], sunrise: '05:57', sunset: '18:46', tithi: ['Dwadashi', '24:12'], nakshatra: ['Shatabhisha', '16:06'], yoga: ['Shukla', '15:40'], karana: ['Kaulava', '12:46'] },
  { date: [2026, 6, 1], sunrise: '05:24', sunset: '19:14', tithi: ['Pratipada', '16:37'], nakshatra: ['Jyeshtha', '19:08'], yoga: ['Siddha', '06:19'], karana: ['Kaulava', '16:37'] },
  { date: [2026, 8, 15], sunrise: '05:50', sunset: '19:01', tithi: ['Tritiya', '17:28'], nakshatra: ['Uttara Phalguni', '27:25'], yoga: ['Shiva', '07:09'], karana: ['Taitila', '06:02'] },
  { date: [2026, 9, 21], sunrise: '06:09', sunset: '18:19', tithi: ['Dashami', '20:00'], nakshatra: ['Uttara Ashadha', null], yoga: ['Shobhana', '16:06'], karana: ['Taitila', '06:58'] },
  { date: [2026, 11, 8], sunrise: '06:38', sunset: '17:31', tithi: ['Chaturdashi', '11:27'], nakshatra: ['Swati', null], yoga: ['Ayushman', '27:03'], karana: ['Shakuni', '11:27'] },
  { date: [2027, 2, 20], sunrise: '06:55', sunset: '18:15', tithi: ['Chaturdashi', '07:59'], nakshatra: ['Ashlesha', '16:07'], yoga: ['Shobhana', '15:08'], karana: ['Vanija', '07:59'] },
  { date: [2027, 3, 25], sunrise: '06:20', sunset: '18:35', tithi: ['Tritiya', '12:37'], nakshatra: ['Swati', '19:39'], yoga: ['Vyaghata', '07:32'], karana: ['Vishti', '12:37'] },
  { date: [2027, 5, 1], sunrise: '05:41', sunset: '18:56', tithi: ['Dashami', '18:53'], nakshatra: ['Shatabhisha', '25:16'], yoga: ['Brahma', '18:43'], karana: ['Vanija', '06:08'] },
]

/** Minutes from local midnight of the civil date, allowing values past 24:00. */
function minsFromMidnight(jd: number, zone: string, date: [number, number, number]): number {
  const dt = toZone(jd, zone)
  const dayOffset = Math.round((Date.UTC(dt.year, dt.month - 1, dt.day) - Date.UTC(date[0], date[1] - 1, date[2])) / 86400000)
  return dayOffset * 1440 + dt.hour * 60 + dt.minute + dt.second / 60
}

describe('published panchang spread-of-the-year cross-check (New Delhi)', () => {
  for (const r of ROWS) {
    const label = r.date.join('-')
    const p = computePanchanga({ year: r.date[0], month: r.date[1], day: r.date[2], latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata' })
    const at = (jd: number) => minsFromMidnight(jd, 'Asia/Kolkata', r.date)

    it(`${label}: sunrise and sunset within 2 min`, () => {
      expect(Math.abs(at(p.sunriseJD) - hm(r.sunrise))).toBeLessThanOrEqual(2)
      expect(Math.abs(at(p.sunsetJD) - hm(r.sunset))).toBeLessThanOrEqual(2)
    })

    it(`${label}: tithi, nakshatra, yoga and karana names match at sunrise`, () => {
      expect(p.tithi.name).toBe(r.tithi[0])
      expect(p.nakshatra.name).toBe(r.nakshatra[0])
      expect(p.yoga.name).toBe(r.yoga[0])
      expect(p.karana.name).toBe(r.karana[0])
    })

    it(`${label}: limb end times within 3 min`, () => {
      expect(Math.abs(at(p.tithi.endJD) - hm(r.tithi[1]))).toBeLessThanOrEqual(3)
      if (r.nakshatra[1]) expect(Math.abs(at(p.nakshatra.endJD) - hm(r.nakshatra[1]))).toBeLessThanOrEqual(3)
      expect(Math.abs(at(p.yoga.endJD) - hm(r.yoga[1]))).toBeLessThanOrEqual(3)
      expect(Math.abs(at(p.karana.endJD) - hm(r.karana[1]))).toBeLessThanOrEqual(3)
    })
  }
})
