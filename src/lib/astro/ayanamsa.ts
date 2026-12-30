/**
 * Ayanamsa — the angular offset between the tropical and sidereal zodiacs.
 *
 * Hindu astronomy measures longitude from the fixed stars (nirayana); western
 * astronomy measures it from the vernal equinox (sayana). The gap between the
 * two zeros is the ayanamsa, and it grows by ~50.29"/year because of
 * precession.
 *
 * We default to Lahiri (Chitra-paksha) — the value adopted by India's 1956
 * Calendar Reform Committee and used by the Indian Astronomical Ephemeris
 * (Rashtriya Panchang). The J2000 anchor is 23.85709°, the Swiss Ephemeris
 * `SE_SIDM_LAHIRI` value, which astro.com, Jagannatha Hora and Prokerala all
 * agree on.
 *
 * Note: drikpanchang.com runs ~0.4' higher than this. We deliberately do not
 * match it — that offset is a measurable bias away from the independent
 * standard. The practical effect is negligible (it shifts a sidereal
 * position by 0.4', moving a nakshatra end-time by ~45 seconds) and is
 * documented rather than fudged.
 */

import { julianCenturies } from './julian'

export type AyanamsaSystem = 'lahiri' | 'raman' | 'krishnamurti' | 'fagan-bradley' | 'tropical'

export interface AyanamsaOptions {
  /** Base ayanamsa in degrees at J2000.0. */
  base: number
  /** Precession in longitude, arcseconds per Julian century. */
  rate: number
  /** Quadratic refinement coefficient (arcsec per century²). */
  rate2?: number
  label: string
}

export const AYANAMSA_SYSTEMS: Record<AyanamsaSystem, AyanamsaOptions> = {
  lahiri: {
    base: 23.85709,
    rate: 5028.796195,
    rate2: 1.1054348,
    label: 'Lahiri (Chitra-paksha)',
  },
  raman: {
    base: 22.370277,
    rate: 5028.796195,
    rate2: 1.1054348,
    label: 'B.V. Raman',
  },
  krishnamurti: {
    base: 23.486111,
    rate: 5028.796195,
    rate2: 1.1054348,
    label: "Krishnamurti (KP)",
  },
  'fagan-bradley': {
    base: 24.736666,
    rate: 5028.796195,
    rate2: 1.1054348,
    label: 'Fagan/Bradley',
  },
  tropical: {
    base: 0,
    rate: 0,
    rate2: 0,
    label: 'Tropical (no ayanamsa)',
  },
}

/**
 * Ayanamsa in degrees for a given Julian Ephemeris Day.
 *
 * @param jed Julian Ephemeris Day (JD in TT)
 * @param system Which ayanamsa convention to use
 */
export function ayanamsa(jed: number, system: AyanamsaSystem = 'lahiri'): number {
  const opts = AYANAMSA_SYSTEMS[system]
  if (!opts || opts.rate === 0) return 0
  const T = julianCenturies(jed)
  const arcsec = opts.rate * T + (opts.rate2 ?? 0) * T * T
  return opts.base + arcsec / 3600
}

/** Convert a tropical longitude to sidereal longitude (degrees, [0,360)). */
export function toSidereal(tropical: number, ayan: number): number {
  const v = (tropical - ayan) % 360
  return v < 0 ? v + 360 : v
}
