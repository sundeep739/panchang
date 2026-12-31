/**
 * App state: the selected place, date, and display preferences.
 *
 * Persisted to localStorage so a returning user finds their settings
 * waiting. The selected date and place are also reflected in the URL, so a
 * view can be shared or bookmarked.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AYANAMSA_SYSTEMS, type AyanamsaSystem } from '../lib/astro/ayanamsa'
import { resolveZone } from '../lib/location/timezone'
import { CITIES, type City } from '../lib/location/cities'
import { isValidISODate, todayISO } from '../lib/date'
import type { Lang } from '../i18n'

// Date helpers used to live here; re-exported so existing imports keep working.
export {
  todayISO,
  parseISO,
  formatISO,
  weekdayName,
  weekdayShort,
  shiftDate,
  formatDuration,
  formatClock,
} from '../lib/date'

export interface Place {
  /** Display name, e.g. "New Delhi". */
  name: string
  state?: string
  country?: string
  latitude: number
  longitude: number
  zone: string
  /** True when the user supplied the coordinates directly. */
  custom?: boolean
}

export interface Preferences {
  place: Place
  /** ISO date string, "YYYY-MM-DD". */
  date: string
  ayanamsa: AyanamsaSystem
  purnimanta: boolean
  /** Show Devanagari alongside the romanised names. */
  showDevanagari: boolean
  /** 12- or 24-hour clock. */
  hour12: boolean
  /** Interface language; null until the user has chosen one. */
  lang: Lang | null
}

const STORAGE_KEY = 'panchang.preferences.v1'

const DEFAULT_PLACE: Place = {
  name: 'New Delhi',
  state: 'Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  zone: 'Asia/Kolkata',
}

export const DEFAULT_PREFERENCES: Preferences = {
  place: DEFAULT_PLACE,
  date: todayISO(),
  ayanamsa: 'lahiri',
  purnimanta: false,
  showDevanagari: true,
  hour12: false,
  lang: null,
}

function loadPreferences(): Preferences {
  if (typeof localStorage === 'undefined') return DEFAULT_PREFERENCES
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PREFERENCES
    return sanitizePreferences(JSON.parse(raw))
  } catch {
    return DEFAULT_PREFERENCES
  }
}

/**
 * Read the initial state from the URL, so a shared link opens the right
 * place and date.
 */
function preferencesFromUrl(): Partial<Preferences> {
  if (typeof window === 'undefined') return {}
  const params = new URLSearchParams(window.location.search)
  const out: Partial<Preferences> = {}

  const date = params.get('d')
  if (isValidISODate(date)) out.date = date

  const lat = params.get('lat')
  const lon = params.get('lon')
  if (lat && lon) {
    const latitude = Number(lat)
    const longitude = Number(lon)
    if (isValidCoordinate(latitude, longitude)) {
      out.place = {
        name: params.get('place') ?? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        latitude,
        longitude,
        zone: resolveZone(params.get('zone'), latitude, longitude),
        custom: true,
      }
    }
  } else if (params.get('place')) {
    const city = params.get('place')!
    const found = cityLookup(city)
    if (found) out.place = found
  }

  return out
}

/** A tiny lookup against the built-in city list, by name. */
function cityLookup(name: string): Place | null {
  const hit = CITIES.find((c) => c.name.toLowerCase() === name.toLowerCase())
  if (!hit) return null
  return {
    name: hit.name,
    state: hit.state,
    country: hit.country,
    latitude: hit.latitude,
    longitude: hit.longitude,
    zone: resolveZone(hit.zone, hit.latitude, hit.longitude),
  }
}

function isValidCoordinate(latitude: unknown, longitude: unknown): boolean {
  return (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  )
}

function sanitizePlace(raw: unknown): Place | null {
  if (!raw || typeof raw !== 'object') return null
  const p = raw as Partial<Place>
  if (!isValidCoordinate(p.latitude, p.longitude)) return null
  const latitude = p.latitude as number
  const longitude = p.longitude as number
  return {
    ...p,
    name: typeof p.name === 'string' && p.name ? p.name : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
    latitude,
    longitude,
    zone: resolveZone(p.zone, latitude, longitude),
  }
}

/**
 * Merge stored preferences onto the defaults, dropping any field that is
 * missing, of the wrong type or out of range (e.g. from an older schema).
 */
export function sanitizePreferences(raw: unknown): Preferences {
  const out: Preferences = { ...DEFAULT_PREFERENCES }
  if (!raw || typeof raw !== 'object') return out
  const r = raw as Record<string, unknown>
  const place = sanitizePlace(r.place)
  if (place) out.place = place
  if (isValidISODate(r.date)) out.date = r.date
  if (typeof r.ayanamsa === 'string' && r.ayanamsa in AYANAMSA_SYSTEMS) out.ayanamsa = r.ayanamsa as AyanamsaSystem
  if (typeof r.purnimanta === 'boolean') out.purnimanta = r.purnimanta
  if (typeof r.showDevanagari === 'boolean') out.showDevanagari = r.showDevanagari
  if (typeof r.hour12 === 'boolean') out.hour12 = r.hour12
  if (r.lang === 'en' || r.lang === 'hi') out.lang = r.lang
  return out
}

/** Forget stored preferences and return to the defaults (used after a crash). */
export function resetPreferences(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage unavailable.
  }
}

export function usePreferences() {
  const [prefs, setPrefs] = useState<Preferences>(() => ({
    ...loadPreferences(),
    ...preferencesFromUrl(),
  }))

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
    } catch {
      // Storage may be unavailable (private browsing); the app still works.
    }
  }, [prefs])

  // Keep the URL in sync so the view can be shared.
  useEffect(() => {
    const params = new URLSearchParams()
    params.set('d', prefs.date)
    params.set('lat', prefs.place.latitude.toFixed(4))
    params.set('lon', prefs.place.longitude.toFixed(4))
    params.set('zone', prefs.place.zone)
    params.set('place', prefs.place.name)
    const next = `${window.location.pathname}?${params.toString()}`
    window.history.replaceState(null, '', next)
  }, [prefs])

  const update = useCallback(<K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPrefs((p) => ({ ...p, [key]: value }))
  }, [])

  const setPlace = useCallback((place: Place) => {
    setPrefs((p) => ({ ...p, place }))
  }, [])

  const setCity = useCallback((city: City) => {
    setPrefs((p) => ({
      ...p,
      place: {
        name: city.name,
        state: city.state,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude,
        zone: resolveZone(city.zone, city.latitude, city.longitude),
      },
    }))
  }, [])

  return useMemo(
    () => ({ prefs, update, setPlace, setCity }),
    [prefs, update, setPlace, setCity],
  )
}
