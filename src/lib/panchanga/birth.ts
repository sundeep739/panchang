/**
 * Birth nakshatra and birth moon sign (janma nakshatra / janma rashi).
 *
 * Both are read off the Moon's sidereal longitude at the moment of birth.
 * The longitude itself does not depend on the birthplace; the place only
 * fixes the time zone that turns the wall-clock birth time into an instant.
 */

import { siderealMoonLongitude } from '../astro/ephemeris'
import type { AyanamsaSystem } from '../astro/ayanamsa'
import { jdLocalTime } from '../location/timezone'
import { NAKSHATRA_SPAN, PADA_SPAN } from './nakshatra'

export interface BirthMoon {
  /** Nakshatra, 1-27. */
  nakshatra: number
  /** Pada (quarter), 1-4. */
  pada: number
  /** Rashi, 0-11 (0 = Mesha). */
  rashi: number
  /** Sidereal longitude of the Moon, 0-360°. */
  longitude: number
  /** Minutes until the Moon leaves its nakshatra or rashi, whichever is sooner. */
  minutesToBoundary: number
  /** Minutes since the Moon entered its nakshatra or rashi, whichever is later. */
  minutesFromBoundary: number
  /** True if a few minutes' error in birth time could change the result. */
  nearBoundary: boolean
}

/** Mean daily motion of the Moon, used only to turn degrees into minutes. */
const MOON_DEG_PER_MIN = 13.176 / 1440

/** Within this many minutes of a boundary, flag the result as uncertain. */
const BOUNDARY_WARN_MIN = 30

export interface BirthInput {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  /** IANA zone of the birthplace. */
  zone: string
  ayanamsa?: AyanamsaSystem
}

/** Moon sign and nakshatra for a local civil birth time. */
export function birthMoon(input: BirthInput): BirthMoon {
  const jd = jdLocalTime(input.year, input.month, input.day, input.hour, input.minute, 0, input.zone)
  const lon = siderealMoonLongitude(jd, input.ayanamsa ?? 'lahiri')

  const nakshatra = Math.floor(lon / NAKSHATRA_SPAN) + 1
  const pada = Math.floor((lon % NAKSHATRA_SPAN) / PADA_SPAN) + 1
  const rashi = Math.floor(lon / 30)

  const intoNak = lon % NAKSHATRA_SPAN
  const intoRashi = lon % 30
  const degToEnd = Math.min(NAKSHATRA_SPAN - intoNak, 30 - intoRashi)
  const degFromStart = Math.min(intoNak, intoRashi)

  const minutesToBoundary = degToEnd / MOON_DEG_PER_MIN
  const minutesFromBoundary = degFromStart / MOON_DEG_PER_MIN

  return {
    nakshatra,
    pada,
    rashi,
    longitude: lon,
    minutesToBoundary,
    minutesFromBoundary,
    nearBoundary: Math.min(minutesToBoundary, minutesFromBoundary) < BOUNDARY_WARN_MIN,
  }
}
