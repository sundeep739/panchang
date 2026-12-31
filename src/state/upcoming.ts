/**
 * The next few major festivals after a date, for the Today view.
 *
 * Each day costs a festival evaluation (tens of ms), so the result is cached
 * per place and the scan is deferred off the first paint by the caller.
 */

import { festivalsFor, type FestivalOccurrence } from '../lib/panchanga/festivals'
import { parseISO, shiftDate } from '../lib/date'
import { boundedSet } from '../lib/cache'
import type { Place } from './usePreferences'
import type { AyanamsaSystem } from '../lib/astro/ayanamsa'

export interface UpcomingFestival extends FestivalOccurrence {
  iso: string
  daysAway: number
}

const cache = new Map<string, UpcomingFestival[]>()
const CACHE_LIMIT = 64

export function upcomingFestivals(
  fromISO: string,
  place: Place,
  ayanamsa: AyanamsaSystem,
  { count = 4, horizonDays = 75 } = {},
): UpcomingFestival[] {
  const key = [fromISO, place.latitude.toFixed(4), place.longitude.toFixed(4), place.zone, ayanamsa, count, horizonDays].join('|')
  const hit = cache.get(key)
  if (hit) return hit

  const out: UpcomingFestival[] = []
  for (let i = 1; i <= horizonDays && out.length < count; i++) {
    const iso = shiftDate(fromISO, i)
    const { year, month, day } = parseISO(iso)
    const list = festivalsFor({
      year,
      month,
      day,
      latitude: place.latitude,
      longitude: place.longitude,
      zone: place.zone,
      ayanamsa,
    })
    for (const f of list) {
      if (f.kind === 'major' && out.length < count) out.push({ ...f, iso, daysAway: i })
    }
  }
  boundedSet(cache, key, out, CACHE_LIMIT)
  return out
}
