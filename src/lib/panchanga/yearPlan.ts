/**
 * Long-term muhurta planning: classify every day of a month for an activity.
 *
 * Day-level only (panchanga shuddhi at sunrise plus the seasonal rules) so a
 * month is cheap enough to compute on demand. Clock-time lagna windows are
 * left to the finder once a day is chosen.
 */

import type { AyanamsaSystem } from '../astro/ayanamsa'
import { computePanchangaCached } from './compute'
import { assessDay, type ActivityId, type BirthData, type Finding } from './election'

export type DayClass = 'excellent' | 'good' | 'fair' | 'blocked'

export interface PlannedDay {
  iso: string
  day: number
  /** 0 = Sunday. */
  vara: number
  tithi: string
  paksha: 'shukla' | 'krishna'
  nakshatra: string
  score: number
  cls: DayClass
  /** Why the day was blocked, when it was. */
  blockedBy: Finding['key'][]
  findings: Finding[]
}

export interface PlanInput {
  year: number
  /** 1-12 */
  month: number
  latitude: number
  longitude: number
  zone: string
  ayanamsa: AyanamsaSystem
  activity: ActivityId
  birth?: BirthData | null
}

export const EXCELLENT_SCORE = 40
export const GOOD_SCORE = 25

export function classify(score: number, blocked: boolean): DayClass {
  if (blocked) return 'blocked'
  if (score >= EXCELLENT_SCORE) return 'excellent'
  if (score >= GOOD_SCORE) return 'good'
  return 'fair'
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

export function planMonth(input: PlanInput): PlannedDay[] {
  const out: PlannedDay[] = []
  const n = daysInMonth(input.year, input.month)
  for (let day = 1; day <= n; day++) {
    const p = computePanchangaCached({
      year: input.year,
      month: input.month,
      day,
      latitude: input.latitude,
      longitude: input.longitude,
      zone: input.zone,
      ayanamsa: input.ayanamsa,
    })
    const v = assessDay(input.activity, p, input.ayanamsa, input.birth)
    const iso = `${input.year}-${String(input.month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    out.push({
      iso,
      day,
      vara: p.vara,
      tithi: p.tithi.name,
      paksha: p.tithi.paksha,
      nakshatra: p.nakshatra.name,
      score: v.score,
      cls: classify(v.score, v.blocked),
      blockedBy: v.findings.filter((f) => f.block).map((f) => f.key),
      findings: v.findings,
    })
  }
  return out
}

export interface MonthSummary {
  excellent: number
  good: number
  fair: number
  blocked: number
}

export function summarise(days: PlannedDay[]): MonthSummary {
  const s: MonthSummary = { excellent: 0, good: 0, fair: 0, blocked: 0 }
  for (const d of days) s[d.cls]++
  return s
}
