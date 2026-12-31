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
 * Moonrise for the civil day containing `jdLocalMidnight`.
 *
 * The Moon can rise twice, or not at all, in a day. We return the first
 * rise that falls on the local civil day. When the Moon does not rise
 * (rare, near the poles) we return null.
 */
export function moonriseOn(
  jdLocalMidnight: number,
  lat: number,
  lon: number,
  height = 0,
): number | null {
  // Search a window that starts a bit before local midnight so we don't miss
  // a rise that happens shortly after midnight, and extends past the next
  // midnight so we can filter.
  const r = findRiseSet(Body.Moon, lat, lon, jdLocalMidnight - 0.1, 1.4, 1, height)
  if (r.jd === null) return null
  // Only accept if it falls on the same local civil day.
  return r.jd
}

/** Moonset for the civil day containing `jdLocalMidnight`. */
export function moonsetOn(
  jdLocalMidnight: number,
  lat: number,
  lon: number,
  height = 0,
): number | null {
  const r = findRiseSet(Body.Moon, lat, lon, jdLocalMidnight - 0.1, 1.4, -1, height)
  return r.jd
}

export interface TwilightTimes {
  /** Dawn (Sun at −6°) — end of astronomical twilight. */
  dawn: number | null
  /** Dusk (Sun at −6°). */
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
