/**
 * Karana — the half-tithi.
 *
 * A synodic month (30 tithis) contains 60 karanas, each half a tithi, so a
 * karana is ~12 hours. A single panchanga day (sunrise to sunrise) therefore
 * contains 2–3 distinct karanas.
 *
 * The structure (positions are 0-based within the synodic month):
 *   - position 0 is **Kimstughna** — the first half of Shukla Pratipada.
 *   - positions 1–56 are the seven "movable" karanas repeated eight times:
 *     Bava, Balava, Kaulava, Taitila, Gara, Vanija, Vishti.
 *   - positions 57–59 are **Shakuni, Chatushpada, Naga**, which close the
 *     month before the next Shukla Pratipada.
 *
 * Vishti (also called Bhadra) is the one to watch — it is inauspicious and
 * blocks certain observances, which is why Holika Dahan and Raksha Bandhan
 * carry special Bhadra cut-off rules.
 *
 * The karanas derive from the same elongation as the tithi, so they are
 * ayanamsa-invariant.
 */

import { elongation } from '../astro/ephemeris'
import { findForwardCrossing, findBackwardCrossing } from './angular'
import { karanaName, karanaDeva, karanaMeaning, isVishti } from './names'
import type { KaranaInfo } from './types'

/** 360° / 60 = 6° per karana. */
export const KARANA_SPAN = 6

/** A karana is ~12 hours; 18 hours is a safe search bound. */
const MAX_KARANA_DAYS = 18 / 24

/** Raw karana position (0-59) at a Julian Day. */
export function karanaPositionAt(jd: number): { position: number; elongation: number } {
  const el = elongation(jd)
  return { position: Math.floor(el / KARANA_SPAN), elongation: el }
}

/** Full karana information at a Julian Day, with start/end times. */
export function karanaAt(jd: number): KaranaInfo {
  const el = elongation(jd)
  const position = Math.floor(el / KARANA_SPAN)

  const endRes = findForwardCrossing(elongation, jd, (position + 1) * KARANA_SPAN, MAX_KARANA_DAYS)
  const startRes = findBackwardCrossing(
    elongation,
    jd,
    position * KARANA_SPAN,
    MAX_KARANA_DAYS,
  )

  const startJD = startRes.found ? startRes.jd : jd
  const endJD = endRes.found ? endRes.jd : jd

  return {
    position,
    name: karanaName(position),
    deva: karanaDeva(position),
    meaning: karanaMeaning(position),
    isVishti: isVishti(position),
    startJD,
    endJD,
  }
}

/** Every karana overlapping [fromJD, toJD], in chronological order. */
export function karanasBetween(fromJD: number, toJD: number): KaranaInfo[] {
  const out: KaranaInfo[] = []
  let cursor = fromJD
  const seen = new Set<number>()

  for (let guard = 0; guard < 6; guard++) {
    const k = karanaAt(cursor)
    if (!seen.has(k.position)) {
      seen.add(k.position)
      out.push(k)
    }
    if (k.endJD >= toJD) break
    cursor = k.endJD + 1e-9
  }
  return out
}
