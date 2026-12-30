/**
 * The main panchang computation.
 *
 * Given a civil date and a place, this produces the full pañcāṅga:
 * the five limbs (tithi, nakshatra, yoga, karana, vara) as they stand at
 * sunrise, plus the supporting astronomy (rise/set times, lunar month,
 * moon phase, Rahu's position) and the day's muhurta windows.
 *
 * The anchoring rule is the important one: **the Hindu day runs sunrise to
 * sunrise**, and every limb is reported as it is at that sunrise.
 */

import { sunriseOn, sunsetOn, moonriseOn, moonsetOn, twilightOn, solarNoonOn } from '../astro/sunrise'
import { jdLocalMidnight, zoneFor, formatTime } from '../location/timezone'
import { tithiAt, tithisBetween, detectKshayaVriddhi } from './tithi'
import { nakshatraAt } from './nakshatra'
import { yogaAt } from './yoga'
import { karanaAt, karanasBetween } from './karana'
import { masaAt, samvatFor, hasNewYearBegun, rituFor, ayanaFor, sunRashiAt } from './masa'
import { moonPhaseAt } from './moon-phase'
import { rahuAt } from './rahu'
import { siderealMoonLongitude } from '../astro/ephemeris'
import {
  auspiciousWindows,
  inauspiciousWindows,
  rahuKaalSegments,
  bhadraWindow,
} from './muhurta'
import { varaForDate, varaName, rashiInfo } from './names'
import { norm360 } from '../astro/angle'
import { AYANAMSA_SYSTEMS, type AyanamsaSystem } from '../astro/ayanamsa'
import type { Panchanga, PanchangaInput, TimeWindow } from './types'

/**
 * Compute the panchang for a given date and place.
 */
export function computePanchanga(input: PanchangaInput): Panchanga {
  const {
    year,
    month,
    day,
    latitude,
    longitude,
    elevation = 0,
  } = input

  const ayanamsaSystem: AyanamsaSystem = input.ayanamsa ?? 'lahiri'
  const zone = input.zone ?? zoneFor(latitude, longitude)

  const midnightJD = jdLocalMidnight(year, month, day, zone)

  // --- Rise / set -------------------------------------------------------
  // At polar latitudes the Sun may not rise; fall back to local noon so we
  // still produce a usable (if approximate) panchang.
  let sunriseJD = sunriseOn(midnightJD, latitude, longitude, elevation)
  let sunsetJD = sunsetOn(midnightJD, latitude, longitude, elevation)
  let noonJD = solarNoonOn(midnightJD, latitude, longitude, elevation)

  if (sunriseJD === null || sunsetJD === null) {
    // Polar day or polar night: use local noon as the anchor.
    noonJD = noonJD ?? midnightJD + 0.5
    sunriseJD = noonJD - 0.25
    sunsetJD = noonJD + 0.25
  }
  if (noonJD === null) noonJD = (sunriseJD + sunsetJD) / 2

  const moonriseJD = moonriseOn(midnightJD, latitude, longitude, elevation)
  const moonsetJD = moonsetOn(midnightJD, latitude, longitude, elevation)
  twilightOn(midnightJD, latitude, longitude, elevation)

  // The "day" for the purposes of listing tithis and karanas runs from
  // sunrise to the next sunrise.
  const nextSunriseJD = sunriseOn(midnightJD + 1, latitude, longitude, elevation) ?? sunriseJD + 1
  const prevSunriseJD = sunriseOn(midnightJD - 1, latitude, longitude, elevation) ?? sunriseJD - 1

  // --- The five limbs ----------------------------------------------------
  const tithi = tithiAt(sunriseJD)
  const nakshatra = nakshatraAt(sunriseJD, ayanamsaSystem)
  const yoga = yogaAt(sunriseJD, ayanamsaSystem)
  const karana = karanaAt(sunriseJD)

  const tithis = tithisBetween(sunriseJD, nextSunriseJD)
  const karanas = karanasBetween(sunriseJD, nextSunriseJD)

  const vara = varaForDate(year, month, day)
  const { isVriddhi, isKshaya } = detectKshayaVriddhi(
    sunriseJD,
    prevSunriseJD,
    nextSunriseJD,
  )

  // --- Masa, samvat, season ---------------------------------------------
  const masa = masaAt(
    sunriseJD,
    ayanamsaSystem,
    tithi.paksha,
    input.purnimanta ?? false,
  )
  const sunRashi = sunRashiAt(sunriseJD, ayanamsaSystem)
  const ritu = rituFor(sunRashi)
  const ayana = ayanaFor(sunRashi)

  // Chaitra Shukla Pratipada switches the Vikrama/Shaka/Kaliyuga years.
  const samvat = samvatFor(year, hasNewYearBegun(month, masa.amantaName))

  // --- Muhurta -----------------------------------------------------------
  const inausp = inauspiciousWindows(vara, sunriseJD, sunsetJD)
  const auspicious = auspiciousWindows(sunriseJD, noonJD, sunsetJD, vara)

  const vishti = karanas.find((k) => k.isVishti) ?? null
  const bhadra = bhadraWindow(vishti?.startJD ?? null, vishti?.endJD ?? null)

  const muhurta: TimeWindow[] = [
    ...auspicious,
    ...inausp.rahuKaal,
    ...inausp.yamaganda,
    ...inausp.gulika,
    ...(bhadra ? [bhadra] : []),
  ].sort((a, b) => a.startJD - b.startJD)

  const rahu = rahuAt(sunriseJD, ayanamsaSystem)

  return {
    input: {
      year,
      month,
      day,
      latitude,
      longitude,
      zone,
      elevation,
      ayanamsa: ayanamsaSystem,
      purnimanta: input.purnimanta ?? false,
    },
    zone,
    midnightJD,
    sunriseJD,
    sunsetJD,
    noonJD,
    moonriseJD,
    moonsetJD,
    tithi,
    tithis,
    nakshatra,
    yoga,
    karana,
    karanas,
    vara,
    varaName: varaName(vara),
    masa,
    samvat,
    moonPhase: moonPhaseAt(sunriseJD),
    moonRashi: Math.floor(siderealMoonLongitude(sunriseJD, ayanamsaSystem) / 30),
    sunRashi,
    ayana,
    ritu: ritu.name,
    rituDeva: ritu.deva,
    rahu,
    muhurta,
    rahuKaal: rahuKaalSegments(vara, sunriseJD, sunsetJD),
    isVriddhi,
    isKshaya,
  }
}

/**
 * Compute the panchang for a date, with a memoisation cache.
 *
 * The month view and the festival view ask for the same dates repeatedly,
 * so caching by (date, place, options) is worthwhile.
 */
const cache = new Map<string, Panchanga>()

export function computePanchangaCached(input: PanchangaInput): Panchanga {
  const zone = input.zone ?? zoneFor(input.latitude, input.longitude)
  const key = [
    input.year,
    input.month,
    input.day,
    input.latitude.toFixed(4),
    input.longitude.toFixed(4),
    zone,
    input.elevation ?? 0,
    input.ayanamsa ?? 'lahiri',
  ].join('|')

  const hit = cache.get(key)
  if (hit) return hit

  const result = computePanchanga({ ...input, zone })
  cache.set(key, result)
  return result
}

/** Clear the panchang cache (used by tests). */
export function clearPanchangaCache(): void {
  cache.clear()
}

export { rashiInfo, formatTime, norm360, AYANAMSA_SYSTEMS }
