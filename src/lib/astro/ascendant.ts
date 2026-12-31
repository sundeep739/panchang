/**
 * Lagna (ascendant) and planetary longitudes, for muhurta election.
 *
 * The ascendant is the ecliptic point rising on the eastern horizon. It is
 * computed from the local apparent sidereal time (RAMC), the true obliquity
 * and the latitude:
 *
 *   tan λ = −cos(RAMC) / ( sin(ε)·tan(φ) + cos(ε)·sin(RAMC) )
 *
 * with the quadrant fixed so the result lies on the eastern horizon.
 */

import { Body, GeoVector, Ecliptic, SiderealTime, e_tilt, MakeTime } from 'astronomy-engine'
import { jdToDate } from './julian'
import { norm360 } from './angle'
import { ayanamsa, toSidereal, type AyanamsaSystem } from './ayanamsa'
import { toTT, siderealMoonLongitude, siderealSunLongitude } from './ephemeris'

const RAD = Math.PI / 180

/** Tropical longitude of the ascendant, degrees [0, 360). */
export function tropicalAscendant(jd: number, latitude: number, longitude: number): number {
  const time = MakeTime(jdToDate(jd))
  // Apparent sidereal time at Greenwich, hours -> degrees, then local.
  const ramc = norm360(SiderealTime(time) * 15 + longitude) * RAD
  const eps = e_tilt(time).tobl * RAD
  const phi = latitude * RAD

  const y = -Math.cos(ramc)
  const x = Math.sin(eps) * Math.tan(phi) + Math.cos(eps) * Math.sin(ramc)
  let asc = Math.atan2(y, x) / RAD
  asc = norm360(asc)

  // atan2 can land on the descending point; the ascendant is always on the
  // eastern side, i.e. 0-180° ahead of the meridian (RAMC + 90° ± ...).
  // Test against the MC: the ascendant lies within [MC, MC+180°).
  const mc = norm360(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) / RAD)
  const ahead = norm360(asc - mc)
  if (ahead >= 180) asc = norm360(asc + 180)
  return asc
}

/** Sidereal longitude of the ascendant, degrees [0, 360). */
export function siderealAscendant(
  jd: number,
  latitude: number,
  longitude: number,
  system: AyanamsaSystem = 'lahiri',
): number {
  return toSidereal(tropicalAscendant(jd, latitude, longitude), ayanamsa(toTT(jd), system))
}

export type Graha = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn' | 'Rahu' | 'Ketu'

const PLANET_BODIES: Record<'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn', Body> = {
  Mars: Body.Mars,
  Mercury: Body.Mercury,
  Jupiter: Body.Jupiter,
  Venus: Body.Venus,
  Saturn: Body.Saturn,
}

/** Sidereal longitude of a graha (Sun, Moon or one of the five planets). */
export function siderealGrahaLongitude(
  graha: 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn',
  jd: number,
  system: AyanamsaSystem = 'lahiri',
): number {
  if (graha === 'Sun') return siderealSunLongitude(jd, system)
  if (graha === 'Moon') return siderealMoonLongitude(jd, system)
  const vec = GeoVector(PLANET_BODIES[graha], jdToDate(jd), true)
  const lon = Ecliptic(vec).elon
  return toSidereal(norm360(lon), ayanamsa(toTT(jd), system))
}
