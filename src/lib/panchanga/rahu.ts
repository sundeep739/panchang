/**
 * Rahu and Ketu — the lunar nodes.
 *
 * Rahu is the ascending node of the Moon's orbit on the ecliptic; Ketu is
 * the descending node, always exactly 180° away. The node regresses through
 * the zodiac in ~18.6 years, completing one lap against the fixed stars in
 * ~27.4 years.
 *
 * The traditional method of computing the node's position is the
 * "descending node of the Moon's mean orbit", which is what the mean
 * elements give us — the true node oscillates about it by up to 1.6°.
 */

import { JD_J2000 } from '../astro/julian'
import { norm360 } from '../astro/angle'
import { ayanamsa } from '../astro/ayanamsa'
import { toTT } from '../astro/ephemeris'
import type { AyanamsaSystem } from '../astro/ayanamsa'

/**
 * The mean ascending node of the Moon, in tropical degrees.
 *
 * Uses the standard mean-elements series (Meeus, *Astronomical Algorithms*,
 * chapter 47), which is the traditional "Rahu" of the panchang.
 */
export function meanAscendingNode(jd: number): number {
  const T = (jd - JD_J2000) / 36525
  // Mean elongation from the Sun.
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T
  // Mean anomaly of the Sun.
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T
  // Mean anomaly of the Moon.
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T
  // Argument of latitude of the Moon.
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T

  // Longitude of the ascending node.
  const omega =
    125.0445222 -
    1934.1362615 * T +
    0.0020708 * T * T +
    T * T * T / 450000

  // The main periodic terms of the node.
  const dRad = (D * Math.PI) / 180
  const mRad = (M * Math.PI) / 180
  const mpRad = (Mp * Math.PI) / 180
  const fRad = (F * Math.PI) / 180

  const delta =
    -0.902 * Math.sin(mRad) +
    0.039 * Math.sin(2 * dRad) +
    0.011 * Math.sin(2 * fRad) -
    0.009 * Math.sin(2 * mpRad) +
    0.008 * Math.sin(2 * dRad - 2 * mpRad)

  return norm360(omega + delta)
}

/**
 * Rahu's sidereal position at a Julian Day.
 */
export function rahuAt(
  jd: number,
  system: AyanamsaSystem = 'lahiri',
): { rashi: number; degreeInRashi: number; longitude: number } {
  const tropical = meanAscendingNode(jd)
  const ayan = ayanamsa(toTT(jd), system)
  const sidereal = norm360(tropical - ayan)
  const rashi = Math.floor(sidereal / 30)
  return {
    rashi,
    degreeInRashi: sidereal - rashi * 30,
    longitude: sidereal,
  }
}

/** Ketu's sidereal position — always 180° from Rahu. */
export function ketuAt(
  jd: number,
  system: AyanamsaSystem = 'lahiri',
): { rashi: number; degreeInRashi: number; longitude: number } {
  const r = rahuAt(jd, system)
  const lon = norm360(r.longitude + 180)
  const rashi = Math.floor(lon / 30)
  return { rashi, degreeInRashi: lon - rashi * 30, longitude: lon }
}
