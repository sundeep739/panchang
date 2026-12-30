/**
 * The next few major festivals after a date, for the Today view.
 *
 * Scanning is ~40 ms a day, so the result is cached per place and the
 * scan is deferred off the first paint by the caller.
 */

import { festivalsFor, type FestivalOccurrence } from '../lib/panchanga/festivals'
import { parseISO, shiftDate } from './usePreferences'
import type { Place } from './usePreferences'
import type { AyanamsaSystem } from '../lib/astro/ayanamsa'

export interface UpcomingFestival extends FestivalOccurrence {
  iso: string
  daysAway: number
}

const cache = new Map<string, UpcomingFestival[]>()

export function upcomingFestivals(
  fromISO: string,
  place: Place,
  ayanamsa: AyanamsaSystem,
  { count = 4, horizonDays = 75 } = {},
): UpcomingFestival[] {
  const key = [fromISO, place.latitude.toFixed(3), place.longitude.toFixed(3), place.zone, ayanamsa, count].join('|')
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
  cache.set(key, out)
  return out
}
