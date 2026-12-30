/**
 * Tithi — the lunar day.
 *
 * A tithi is one-thirtieth of the synodic month: each 12° step of the Moon's
 * elongation from the Sun. The elongation grows at 11–14°/day depending on
 * where the Moon is in its orbit, so a tithi is 20–26 hours long — never
 * exactly a day. That is the source of all the calendar's complexity:
 *
 *   - a tithi shorter than 24h can begin *and* end between two sunrises, so
 *     it touches no sunrise — a **kshaya** tithi, "lost" from the count;
 *   - a tithi longer than 24h runs at two consecutive sunrises — a
 *     **vriddhi** tithi, counted twice.
 *
 * Note that tithi is *invariant* under ayanamsa: it depends on the
 * difference λ☽ − λ☉, and the ayanamsa offset cancels in the subtraction.
 * So we use tropical longitudes directly.
 */

import { elongation } from '../astro/ephemeris'
import { findForwardCrossing, findBackwardCrossing } from './angular'
import { tithiName, tithiDeva, TITHI_MEANINGS } from './names'
import type { TithiInfo, Paksha } from './types'

export const TITHI_DEGREES = 12

/**
 * A tithi never lasts longer than ~30 hours, so any end-time search bracket
 * can be this wide.
 */
const MAX_TITHI_DAYS = 30 / 24

/** Raw tithi index (1-30) at a Julian Day, plus the raw elongation. */
export function tithiIndexAt(jd: number): { index: number; elongation: number } {
  const el = elongation(jd)
  return { index: Math.floor(el / TITHI_DEGREES) + 1, elongation: el }
}

/**
 * Full tithi information at a Julian Day, including its start and end times.
 *
 * The end time is found by bisecting on the elongation crossing the next
 * multiple of 12°. The start time is found the same way, searching
 * backwards.
 */
export function tithiAt(jd: number): TithiInfo {
  const el = elongation(jd)
  const index = Math.floor(el / TITHI_DEGREES) + 1
  const paksha: Paksha = index <= 15 ? 'shukla' : 'krishna'
  const indexInPaksha = index <= 15 ? index : index - 15

  // End of this tithi: elongation reaches index × 12°.
  const endRes = findForwardCrossing(elongation, jd, index * TITHI_DEGREES, MAX_TITHI_DAYS)
  // Start: elongation reached (index − 1) × 12°.
  const startRes = findBackwardCrossing(
    elongation,
    jd,
    (index - 1) * TITHI_DEGREES,
    MAX_TITHI_DAYS,
  )

  const startJD = startRes.found ? startRes.jd : jd
  const endJD = endRes.found ? endRes.jd : jd
  const span = endJD - startJD
  const fraction = span > 0 ? Math.min(1, Math.max(0, (jd - startJD) / span)) : 0

  return {
    index,
    indexInPaksha,
    paksha,
    name: tithiName(indexInPaksha, paksha),
    deva: tithiDeva(indexInPaksha, paksha),
    meaning: TITHI_MEANINGS[indexInPaksha - 1] ?? '',
    startJD,
    endJD,
    fraction,
  }
}

/**
 * Every tithi that overlaps the interval [fromJD, toJD], in chronological
 * order.
 *
 * This is what the UI shows as the day's tithi sequence — a civil day
 * normally contains 2 tithis, but can contain 3 (a long tithi at both ends)
 * and occasionally only 1.
 */
export function tithisBetween(fromJD: number, toJD: number): TithiInfo[] {
  const out: TithiInfo[] = []
  let cursor = fromJD
  const seen = new Set<number>()

  for (let guard = 0; guard < 6; guard++) {
    const t = tithiAt(cursor)
    if (!seen.has(t.index)) {
      seen.add(t.index)
      out.push(t)
    }
    if (t.endJD >= toJD) break
    cursor = t.endJD + 1e-9
  }
  return out
}

/**
 * Detect whether the tithi at `jd` is a repeat (vriddhi) of the tithi at
 * the previous sunrise, and whether a tithi has been skipped (kshaya).
 *
 * Vriddhi: the tithi index at the previous sunrise equals the one now.
 * Kshaya: the tithi index at the next sunrise is 2 more than the current
 * one, meaning the one in between never touched a sunrise.
 */
export function detectKshayaVriddhi(
  jd: number,
  prevSunriseJD: number,
  nextSunriseJD: number,
): { isVriddhi: boolean; isKshaya: boolean } {
  const current = tithiIndexAt(jd).index
  const previous = tithiIndexAt(prevSunriseJD).index
  const next = tithiIndexAt(nextSunriseJD).index

  return {
    isVriddhi: current === previous,
    isKshaya: next - current === 2,
  }
}
