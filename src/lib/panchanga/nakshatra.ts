/**
 * Nakshatra — the lunar mansion.
 *
 * The 27 nakshatras divide the sidereal circle into equal arcs of 13°20′.
 * The Moon moves ~13.2°/day, so it crosses roughly one nakshatra per day —
 * sometimes two, which is why the UI shows the full sequence.
 *
 * Each nakshatra is quartered into 4 padas of 3°20′ — 108 padas in total,
 * which is where the 108-bead mala comes from.
 *
 * Unlike tithi, nakshatra depends on an *absolute* sidereal position, so it
 * does shift with the ayanamsa choice.
 */

import { siderealMoonLongitude } from '../astro/ephemeris'
import { findForwardCrossing, findBackwardCrossing } from './angular'
import { nakshatraInfo } from './names'
import type { AyanamsaSystem } from '../astro/ayanamsa'
import type { NakshatraInfo } from './types'

/** 360° / 27 = 13°20′. */
export const NAKSHATRA_SPAN = 360 / 27
/** Each pada is a quarter of a nakshatra: 3°20′. */
export const PADA_SPAN = NAKSHATRA_SPAN / 4

/** The Moon can spend at most ~2 days in a nakshatra; 3 days is a safe bound. */
const MAX_NAKSHATRA_DAYS = 3

/** Raw nakshatra index (1-27) and pada (1-4) at a Julian Day. */
export function nakshatraIndexAt(
  jd: number,
  system: AyanamsaSystem = 'lahiri',
): { index: number; pada: number; longitude: number } {
  const lon = siderealMoonLongitude(jd, system)
  const index = Math.floor(lon / NAKSHATRA_SPAN) + 1
  const pada = Math.floor((lon % NAKSHATRA_SPAN) / PADA_SPAN) + 1
  return { index, pada, longitude: lon }
}

/** Full nakshatra information at a Julian Day, with start/end times. */
export function nakshatraAt(
  jd: number,
  system: AyanamsaSystem = 'lahiri',
): NakshatraInfo {
  const lonFn = (t: number) => siderealMoonLongitude(t, system)
  const lon = lonFn(jd)
  const index = Math.floor(lon / NAKSHATRA_SPAN) + 1
  const pada = Math.floor((lon % NAKSHATRA_SPAN) / PADA_SPAN) + 1
  const info = nakshatraInfo(index)

  // End: the Moon reaches index × 13°20′.
  const endRes = findForwardCrossing(
    lonFn,
    jd,
    index * NAKSHATRA_SPAN,
    MAX_NAKSHATRA_DAYS,
  )
  // Start: the Moon reached (index − 1) × 13°20′.
  const startRes = findBackwardCrossing(
    lonFn,
    jd,
    (index - 1) * NAKSHATRA_SPAN,
    MAX_NAKSHATRA_DAYS,
  )

  const startJD = startRes.found ? startRes.jd : jd
  const endJD = endRes.found ? endRes.jd : jd
  const span = endJD - startJD
  const fraction = span > 0 ? Math.min(1, Math.max(0, (jd - startJD) / span)) : 0

  return {
    index,
    pada,
    name: info.name,
    deva: info.deva,
    deity: info.deity,
    lord: info.lord,
    dashaLord: info.dashaLord,
    nature: info.nature,
    padaDeity: info.padaDeities[pada - 1],
    startJD,
    endJD,
    fraction,
  }
}

/** Every nakshatra overlapping [fromJD, toJD], in chronological order. */
export function nakshatrasBetween(
  fromJD: number,
  toJD: number,
  system: AyanamsaSystem = 'lahiri',
): NakshatraInfo[] {
  const out: NakshatraInfo[] = []
  let cursor = fromJD
  const seen = new Set<number>()

  for (let guard = 0; guard < 5; guard++) {
    const n = nakshatraAt(cursor, system)
    if (!seen.has(n.index)) {
      seen.add(n.index)
      out.push(n)
    }
    if (n.endJD >= toJD) break
    cursor = n.endJD + 1e-9
  }
  return out
}
