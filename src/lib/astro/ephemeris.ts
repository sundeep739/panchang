/**
 * Ephemeris layer — thin, cached wrapper over astronomy-engine (MIT).
 *
 * astronomy-engine already handles ΔT internally: it takes a UTC instant and
 * converts to Terrestrial Time for the series evaluation. We keep our own
 * Julian Day (UT) as the working coordinate because that is what civil time
 * is expressed in, and convert to TT only where a timescale actually matters
 * (the ayanamsa polynomial).
 *
 * Accuracy: astronomy-engine's SunPosition and EclipticGeoMoon give the
 * apparent ecliptic-of-date longitudes to well under an arcsecond for the Sun
 * and about an arcminute for the Moon. A 1' Moon error is ~0.06' of
 * elongation, which translates to a tithi end-time error of roughly 4
 * seconds.
 */

import {
  SunPosition,
  EclipticGeoMoon,
  MakeTime,
  DeltaT_EspenakMeeus,
  type AstroTime,
} from 'astronomy-engine'
import { jdToDate, JD_UNIX_EPOCH } from './julian'
import { norm360 } from './angle'
import { ayanamsa, toSidereal, type AyanamsaSystem } from './ayanamsa'

/** Convert a Julian Day (UT) to an astronomy-engine AstroTime. */
export function jdToAstroTime(jd: number): AstroTime {
  return MakeTime(jdToDate(jd))
}

/** Convert an astronomy-engine AstroTime back to a Julian Day (UT). */
export function astroTimeToJD(time: AstroTime): number {
  return time.date.getTime() / 86400000 + JD_UNIX_EPOCH
}

/**
 * ΔT in seconds (TT − UT) for a given UT Julian Day.
 *
 * Uses the Espenak & Meeus polynomial set (the same one NASA/JPL publishes
 * and that astronomy-engine uses internally), so our ayanamsa evaluation and
 * the ephemeris agree on the timescale.
 */
export function deltaT(jd: number): number {
  // astronomy-engine's ΔT function takes UT expressed as a Julian Day.
  return DeltaT_EspenakMeeus(jd)
}

/** Julian Ephemeris Day (TT) for a given UT Julian Day. */
export function toTT(jd: number): number {
  return jd + deltaT(jd) / 86400
}

// ---------------------------------------------------------------------------
// Memoisation
//
// astronomy-engine's Moon evaluation is the expensive call (a long series
// expansion). The UI asks for the same instants repeatedly — e.g. the tithi
// end-time bisection evaluates the same bracket midpoints — so a small
// LRU-ish cache keyed on a rounded JD is worth a lot.
//
// We round to 1e-9 days (~86 μs) which is 10× finer than the bisection
// tolerance, so the cache never limits the precision of a search result,
// while still collapsing repeated calls.
// ---------------------------------------------------------------------------

const CACHE_LIMIT = 4096
const sunCache = new Map<number, number>()
const moonCache = new Map<number, number>()

function cacheGet<T>(cache: Map<number, T>, key: number): T | undefined {
  return cache.get(key)
}

function cacheSet<T>(cache: Map<number, T>, key: number, value: T): void {
  if (cache.size >= CACHE_LIMIT) {
    // Drop the oldest quarter. Map preserves insertion order.
    const drop = Math.floor(CACHE_LIMIT / 4)
    let i = 0
    for (const k of cache.keys()) {
      cache.delete(k)
      if (++i >= drop) break
    }
  }
  cache.set(key, value)
}

function cacheKey(jd: number): number {
  // 1e-9 days ≈ 86 μs. JD × 1e9 is ~2.5e15, still exactly representable
  // as an integer, so the key is exact.
  return Math.round(jd * 1e9)
}

/** Clear the ephemeris caches (used by tests). */
export function clearEphemerisCache(): void {
  sunCache.clear()
  moonCache.clear()
}

/**
 * Apparent geocentric ecliptic longitude of the Sun, in degrees.
 * Tropical (measured from the vernal equinox of date).
 */
export function sunLongitude(jd: number): number {
  const key = cacheKey(jd)
  const hit = cacheGet(sunCache, key)
  if (hit !== undefined) return hit
  const lon = norm360(SunPosition(jdToDate(jd)).elon)
  cacheSet(sunCache, key, lon)
  return lon
}

/**
 * Apparent geocentric ecliptic longitude of the Moon, in degrees.
 * Tropical (measured from the vernal equinox of date).
 */
export function moonLongitude(jd: number): number {
  const key = cacheKey(jd)
  const hit = cacheGet(moonCache, key)
  if (hit !== undefined) return hit
  const lon = norm360(EclipticGeoMoon(jdToDate(jd)).lon)
  cacheSet(moonCache, key, lon)
  return lon
}

/** Ecliptic latitude of the Moon, in degrees. */
export function moonLatitude(jd: number): number {
  return EclipticGeoMoon(jdToDate(jd)).lat
}

/**
 * The Moon's elongation from the Sun: λ☽ − λ☉, normalised to [0, 360).
 *
 * This is the fundamental quantity of the panchang — a tithi is simply 12° of
 * it. Because it is a *difference* of two longitudes, the ayanamsa cancels
 * out, so the tithi is identical in the tropical and sidereal frames.
 */
export function elongation(jd: number): number {
  return norm360(moonLongitude(jd) - sunLongitude(jd))
}

/** Sidereal (nirayana) longitude of the Moon, in [0, 360). */
export function siderealMoonLongitude(jd: number, system: AyanamsaSystem = 'lahiri'): number {
  return toSidereal(moonLongitude(jd), ayanamsa(toTT(jd), system))
}

/** Sidereal (nirayana) longitude of the Sun, in [0, 360). */
export function siderealSunLongitude(jd: number, system: AyanamsaSystem = 'lahiri'): number {
  return toSidereal(sunLongitude(jd), ayanamsa(toTT(jd), system))
}

/**
 * The sum λ☉ + λ☽ (tropical). The yoga is derived from this, made sidereal by
 * subtracting 2× the ayanamsa.
 */
export function sunMoonSum(jd: number): number {
  return norm360(sunLongitude(jd) + moonLongitude(jd))
}
