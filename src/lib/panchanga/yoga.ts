/**
 * Yoga — the sum of the Sun's and Moon's longitudes.
 *
 * Unlike the tithi (a difference) and the nakshatra (a single body), the
 * yoga is derived from a *sum*, so it needs the sidereal frame: we subtract
 * 2× the ayanamsa, once for each body.
 *
 * The 27 yogas are simply the sidereal circle divided into 27 equal arcs of
 * 13°20′ — the same span as a nakshatra, but measured from a different
 * starting point (the sum, not the Moon alone).
 */

import { siderealSunLongitude, siderealMoonLongitude } from '../astro/ephemeris'
import { findForwardCrossing, findBackwardCrossing } from './angular'
import { yogaName, yogaDeva, YOGA_MEANINGS } from './names'
import { norm360 } from '../astro/angle'
import type { AyanamsaSystem } from '../astro/ayanamsa'
import type { YogaInfo } from './types'

export const YOGA_SPAN = 360 / 27

/**
 * The sidereal sum λ☉ + λ☽, in [0, 360).
 *
 * Each longitude is already made sidereal (ayanamsa subtracted individually),
 * so their sum is the sidereal sum — no extra correction needed.
 */
export function yogaSum(jd: number, system: AyanamsaSystem = 'lahiri'): number {
  const sun = siderealSunLongitude(jd, system)
  const moon = siderealMoonLongitude(jd, system)
  return norm360(sun + moon)
}

/** Raw yoga index (1-27) at a Julian Day. */
export function yogaIndexAt(jd: number, system: AyanamsaSystem = 'lahiri'): number {
  const sum = yogaSum(jd, system)
  return Math.floor(sum / YOGA_SPAN) + 1
}

/** Full yoga information at a Julian Day, with start/end times. */
export function yogaAt(jd: number, system: AyanamsaSystem = 'lahiri'): YogaInfo {
  const sumFn = (t: number) => yogaSum(t, system)
  const sum = sumFn(jd)
  const index = Math.floor(sum / YOGA_SPAN) + 1

  const endRes = findForwardCrossing(sumFn, jd, index * YOGA_SPAN, 2)
  const startRes = findBackwardCrossing(sumFn, jd, (index - 1) * YOGA_SPAN, 2)

  const startJD = startRes.found ? startRes.jd : jd
  const endJD = endRes.found ? endRes.jd : jd
  const span = endJD - startJD
  const fraction = span > 0 ? Math.min(1, Math.max(0, (jd - startJD) / span)) : 0

  return {
    index,
    name: yogaName(index),
    deva: yogaDeva(index),
    meaning: YOGA_MEANINGS[index - 1] ?? '',
    startJD,
    endJD,
    fraction,
  }
}
