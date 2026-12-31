/**
 * "Right now" — which windows of the day are active at a given instant,
 * and what comes next. Pure functions, so the UI stays thin and testable.
 */

import type { Panchanga, TimeWindow } from './types'
import { JD_UNIX_EPOCH } from '../astro/julian'

export interface NowStatus {
  /** Windows containing the instant. */
  active: TimeWindow[]
  /** The next window to start after the instant, of each quality. */
  nextAuspicious: TimeWindow | null
  nextInauspicious: TimeWindow | null
  /** True when the instant falls inside this panchang's sunrise-to-sunrise day. */
  inDay: boolean
}

export function nowStatus(p: Panchanga, jd: number): NowStatus {
  const active = p.muhurta.filter((w) => w.startJD <= jd && jd < w.endJD)
  const upcoming = p.muhurta
    .filter((w) => w.startJD > jd)
    .sort((a, b) => a.startJD - b.startJD)
  return {
    active,
    nextAuspicious: upcoming.find((w) => w.quality === 'auspicious') ?? null,
    nextInauspicious: upcoming.find((w) => w.quality === 'inauspicious') ?? null,
    inDay: jd >= p.sunriseJD && jd < p.sunriseJD + 1,
  }
}

/** A JD as a JavaScript millisecond timestamp. */
export function jdToMs(jd: number): number {
  return (jd - JD_UNIX_EPOCH) * 86400000
}

/** The current instant as a Julian Day. */
export function nowJD(ms = Date.now()): number {
  return ms / 86400000 + JD_UNIX_EPOCH
}

/** "in 2h 15m", "in 12m", "now". */
export function formatCountdown(fromJD: number, toJD: number): string {
  const mins = Math.round((toJD - fromJD) * 1440)
  if (mins <= 0) return 'now'
  if (mins < 60) return `in ${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (h < 24) return m ? `in ${h}h ${m}m` : `in ${h}h`
  const d = Math.round(mins / 1440)
  return d === 1 ? 'tomorrow' : `in ${d} days`
}
