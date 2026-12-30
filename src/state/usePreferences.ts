/**
 * App state: the selected place, date, and display preferences.
 *
 * Persisted to localStorage so a returning user finds their settings
 * waiting. The selected date and place are also reflected in the URL, so a
 * view can be shared or bookmarked.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { AyanamsaSystem } from '../lib/astro/ayanamsa'
import { zoneFor } from '../lib/location/timezone'
import { CITIES, type City } from '../lib/location/cities'
import { createI18n, type I18n, type Lang } from '../i18n'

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

/** Today as an ISO date in the *browser's* local timezone. */
export function todayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Split an ISO date into its parts. */
export function parseISO(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split('-').map(Number)
  return { year: y, month: m, day: d }
}

/** Format an ISO date as "21 October 2026". */
export function formatISO(iso: string, style: 'long' | 'medium' | 'short' = 'long', i18n: I18n = createI18n('en')): string {
  const { year, month, day } = parseISO(iso)
  const name = i18n.month(month)
  if (style === 'short') return `${i18n.num(day)} ${i18n.hi ? name : name.slice(0, 3)}`
  return `${i18n.num(day)} ${name} ${i18n.num(year)}`
}

/** The weekday name for an ISO date. */
export function weekdayName(iso: string, i18n: I18n = createI18n('en')): string {
  const { year, month, day } = parseISO(iso)
  return i18n.weekday(new Date(Date.UTC(year, month - 1, day)).getUTCDay())
}

/** The short weekday name for an ISO date. */
export function weekdayShort(iso: string, i18n: I18n = createI18n('en')): string {
  const { year, month, day } = parseISO(iso)
  return i18n.weekdayShort(new Date(Date.UTC(year, month - 1, day)).getUTCDay())
}

/** Shift an ISO date by a number of days. */
export function shiftDate(iso: string, days: number): string {
  const { year, month, day } = parseISO(iso)
  const d = new Date(Date.UTC(year, month - 1, day))
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function loadPreferences(): Preferences {
  if (typeof localStorage === 'undefined') return DEFAULT_PREFERENCES
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PREFERENCES
    const parsed = JSON.parse(raw) as Partial<Preferences>
    return { ...DEFAULT_PREFERENCES, ...parsed }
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
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) out.date = date

  const lat = params.get('lat')
  const lon = params.get('lon')
  if (lat && lon) {
    const latitude = Number(lat)
    const longitude = Number(lon)
    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      const zone = params.get('zone') ?? zoneFor(latitude, longitude)
      out.place = {
        name: params.get('place') ?? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        latitude,
        longitude,
        zone,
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
    zone: hit.zone ?? zoneFor(hit.latitude, hit.longitude),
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
        zone: city.zone ?? zoneFor(city.latitude, city.longitude),
      },
    }))
  }, [])

  return useMemo(
    () => ({ prefs, update, setPlace, setCity }),
    [prefs, update, setPlace, setCity],
  )
}

/** Format a span given in days (a JD difference) as "10h 20m". */
export function formatDuration(days: number, i18n: I18n = createI18n('en')): string {
  return i18n.duration(days)
}

/** Format a Julian Day as a clock time, honouring the 12/24-hour preference. */
export function formatClock(jd: number, zone: string, hour12: boolean): string {
  const d = new Date((jd - 2440587.5) * 86400000)
  // Use Intl for the zone-aware formatting so DST is respected.
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hour12,
  }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const hour = get('hour')
  const minute = get('minute')
  const dayPeriod = get('dayPeriod')
  return hour12 ? `${hour}:${minute} ${dayPeriod}`.trim() : `${hour}:${minute}`
}

