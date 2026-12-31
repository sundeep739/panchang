/**
 * Sunrise, sunset, moonrise, moonset and twilight.
 *
 * These anchor the whole panchang: the Hindu day runs sunrise → sunrise, and
 * every limb of the panchanga is reported "as at sunrise".
 *
 * Convention: astronomy-engine's `SearchRiseSet` models atmospheric
 * refraction (~34′) and the body's semi-diameter (~16′ for the Sun), giving
 * an effective apparent horizon of ~0°50′ below the true horizon. This is
 * the standard convention used by published Indian almanacs and by the
 * Government of India's Rashtriya Panchang.
 *
 * At polar latitudes (|lat| ≳ 66.5°) the Sun may not rise on a given day. We
 * return null and let the caller fall back to local noon.
 */

import {
  SearchRiseSet,
  SearchAltitude,
  SearchHourAngle,
  Observer,
  Body,
} from 'astronomy-engine'
import { jdToDate, dateToJD } from './julian'
import { astroTimeToJD } from './ephemeris'

export interface RiseSetResult {
  /** Julian Day (UT) of the event, or null if it does not occur. */
  jd: number | null
  /** The event actually found (sunrise may resolve to a "falling" event). */
  found: 'rising' | 'setting' | null
}

function toObserver(lat: number, lon: number, height = 0): Observer {
  return new Observer(lat, lon, height)
}

/**
 * Find a rise or set event for a body within a window.
 *
 * @param jdStart  Julian Day to start searching from.
 * @param limitDays How many days ahead to search.
 */
export function findRiseSet(
  body: Body,
  lat: number,
  lon: number,
  jdStart: number,
  limitDays: number,
  direction: 1 | -1,
  height = 0,
): RiseSetResult {
  const observer = toObserver(lat, lon, height)
  const event = SearchRiseSet(body, observer, direction, jdToDate(jdStart), limitDays)
  if (!event) return { jd: null, found: null }
  return {
    jd: astroTimeToJD(event),
    found: direction === 1 ? 'rising' : 'setting',
  }
}

/**
 * Sunrise for the civil day containing `jdLocalMidnight`.
 *
 * We anchor the search at local midnight and look forward, so the result is
 * the first sunrise of that civil day (not the one that might belong to
 * yesterday's civil day).
 */
export function sunriseOn(
  jdLocalMidnight: number,
  lat: number,
  lon: number,
  height = 0,
): number | null {
  const r = findRiseSet(Body.Sun, lat, lon, jdLocalMidnight, 1.5, 1, height)
  return r.jd
}

/** Sunset for the civil day containing `jdLocalMidnight`. */
export function sunsetOn(
  jdLocalMidnight: number,
  lat: number,
  lon: number,
  height = 0,
): number | null {
  const r = findRiseSet(Body.Sun, lat, lon, jdLocalMidnight, 1.5, -1, height)
  return r.jd
}

/**
 * The first moonrise at or after local midnight.
 *
 * The Moon rises ~50 minutes later each day, so roughly once a month it does
 * not rise at all on a civil day. Rather than return nothing, we return the
 * next rise, which then falls on the following civil day (≥ midnight + 1);
 * the UI marks it as such. Returns null only when the Moon does not rise
 * within the search window (near the poles).
 */
export function moonriseOn(
  jdLocalMidnight: number,
  lat: number,
  lon: number,
  height = 0,
): number | null {
  return findRiseSet(Body.Moon, lat, lon, jdLocalMidnight, 1.5, 1, height).jd
}

/** The first moonset at or after local midnight; see `moonriseOn`. */
export function moonsetOn(
  jdLocalMidnight: number,
  lat: number,
  lon: number,
  height = 0,
): number | null {
  return findRiseSet(Body.Moon, lat, lon, jdLocalMidnight, 1.5, -1, height).jd
}

export interface TwilightTimes {
  /** Astronomical dawn (Sun at −18°). */
  dawn: number | null
  /** Astronomical dusk (Sun at −18°). */
  dusk: number | null
  /** Civil dawn (Sun at −6°). */
  civilDawn: number | null
  /** Civil dusk (Sun at −6°). */
  civilDusk: number | null
}

/**
 * Twilight boundaries.
 *
 * `civilDawn`/`civilDusk` use the standard −6° definition. The panchang
 * tradition's "Pratah Sandhya" and "Sayahna Sandhya" are 48-minute windows
 * adjacent to sunrise and sunset respectively — these are computed in the
 * muhurta module, not here.
 */
export function twilightOn(
  jdLocalMidnight: number,
  lat: number,
  lon: number,
  height = 0,
): TwilightTimes {
  const observer = toObserver(lat, lon, height)
  const start = jdToDate(jdLocalMidnight - 0.1)

  const civilDawnEvt = SearchAltitude(Body.Sun, observer, +1, start, 1.4, -6)
  const civilDuskEvt = SearchAltitude(Body.Sun, observer, -1, start, 1.4, -6)
  const dawnEvt = SearchAltitude(Body.Sun, observer, +1, start, 1.4, -18)
  const duskEvt = SearchAltitude(Body.Sun, observer, -1, start, 1.4, -18)

  return {
    civilDawn: civilDawnEvt ? astroTimeToJD(civilDawnEvt) : null,
    civilDusk: civilDuskEvt ? astroTimeToJD(civilDuskEvt) : null,
    dawn: dawnEvt ? astroTimeToJD(dawnEvt) : null,
    dusk: duskEvt ? astroTimeToJD(duskEvt) : null,
  }
}

/**
 * Local solar noon (the Sun's upper culmination) for a civil day.
 *
 * This is the anchor for the Abhijit Muhurta, which is defined as the 48
 * minutes centred on solar noon.
 */
export function solarNoonOn(
  jdLocalMidnight: number,
  lat: number,
  lon: number,
  height = 0,
): number | null {
  const observer = toObserver(lat, lon, height)
  // Hour angle 0 == upper culmination. Solar noon is always within a few
  // hours of local clock noon, so starting at midnight finds the right one.
  const evt = SearchHourAngle(Body.Sun, observer, 0, jdToDate(jdLocalMidnight), +1)
  return evt ? astroTimeToJD(evt.time) : null
}

export { dateToJD }
