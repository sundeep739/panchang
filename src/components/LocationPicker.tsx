/**
 * The location picker: search, geolocation, and manual coordinates.
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import { searchCities, type City } from '../lib/location/cities'
import { zoneFor } from '../lib/location/timezone'
import type { Place } from '../state/usePreferences'

export function LocationPicker({
  place,
  onSelectCity,
  onSelectPlace,
}: {
  place: Place
  onSelectCity: (city: City) => void
  onSelectPlace: (place: Place) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [locating, setLocating] = useState(false)
  const [geoError, setGeoError] = useState<string | null>(null)
  const [mode, setMode] = useState<'search' | 'manual'>('search')
  const [latInput, setLatInput] = useState(place.latitude.toFixed(4))
  const [lonInput, setLonInput] = useState(place.longitude.toFixed(4))
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setMode('search')
      setGeoError(null)
      // Focus the search box on the next frame so it feels instant.
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const results = useMemo(() => searchCities(query, 24), [query])

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('This browser does not support geolocation.')
      return
    }
    setLocating(true)
    setGeoError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const { latitude, longitude } = pos.coords
        onSelectPlace({
          name: 'My location',
          latitude,
          longitude,
          zone: zoneFor(latitude, longitude),
          custom: true,
        })
        setOpen(false)
      },
      (err) => {
        setLocating(false)
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission was denied. Search for your city instead.'
            : 'Could not determine your location. Search for your city instead.',
        )
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }

  const applyManual = () => {
    const latitude = Number(latInput)
    const longitude = Number(lonInput)
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      setGeoError('Enter a valid latitude and longitude.')
      return
    }
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      setGeoError('Latitude must be −90…90 and longitude −180…180.')
      return
    }
    onSelectPlace({
      name: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
      latitude,
      longitude,
      zone: zoneFor(latitude, longitude),
      custom: true,
    })
    setOpen(false)
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left transition hover:border-white/20 hover:bg-white/[0.07]"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <svg className="h-4 w-4 shrink-0 text-saffron-400" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M10 2c-3.866 0-7 3.134-7 7 0 5.25 7 9 7 9s7-3.75 7-9c0-3.866-3.134-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"
            clipRule="evenodd"
          />
        </svg>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-slate-100">{place.name}</span>
          <span className="block truncate text-[11px] text-slate-500">
            {place.state ? `${place.state}, ` : ''}
            {place.country ?? place.zone}
          </span>
        </span>
        <svg
          className={`ml-1 h-4 w-4 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] animate-fade-up rounded-2xl border border-white/10 bg-indigo-950/95 p-3 shadow-2xl backdrop-blur-xl">
          <div className="mb-3 flex gap-1 rounded-xl bg-white/[0.05] p-1">
            <button
              type="button"
              onClick={() => setMode('search')}
              className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                mode === 'search' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                mode === 'manual' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Coordinates
            </button>
          </div>

          {mode === 'search' ? (
            <>
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for a city…"
                className="input mb-2"
                autoComplete="off"
              />

              <button
                type="button"
                onClick={useMyLocation}
                disabled={locating}
                className="mb-2 flex w-full items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-left text-sm text-slate-200 transition hover:bg-white/[0.06] disabled:opacity-50"
              >
                <svg className="h-4 w-4 text-saffron-400" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 1a1 1 0 011 1v1.06A7.002 7.002 0 0116.94 8H18a1 1 0 110 2h-1.06A7.002 7.002 0 019 16.94V18a1 1 0 11-2 0v-1.06A7.002 7.002 0 012.06 10H1a1 1 0 110-2h1.06A7.002 7.002 0 019 3.06V2a1 1 0 011-1z" />
                </svg>
                {locating ? 'Locating…' : 'Use my current location'}
              </button>

              {geoError && (
                <p className="mb-2 rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {geoError}
                </p>
              )}

              <div className="max-h-72 overflow-y-auto">
                {results.length === 0 ? (
                  <p className="px-2 py-6 text-center text-sm text-slate-500">
                    No city matches “{query}”. Try the Coordinates tab.
                  </p>
                ) : (
                  <ul className="space-y-0.5">
                    {results.map((city) => (
                      <li key={`${city.name}-${city.country}`}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCity(city)
                            setOpen(false)
                          }}
                          className="flex w-full items-baseline justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition hover:bg-white/[0.07]"
                        >
                          <span className="truncate text-sm text-slate-100">{city.name}</span>
                          <span className="shrink-0 truncate text-[11px] text-slate-500">
                            {[city.state, city.country].filter(Boolean).join(', ')}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="label">Latitude</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={latInput}
                    onChange={(e) => setLatInput(e.target.value)}
                    className="input mt-1"
                  />
                </label>
                <label className="block">
                  <span className="label">Longitude</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={lonInput}
                    onChange={(e) => setLonInput(e.target.value)}
                    className="input mt-1"
                  />
                </label>
              </div>
              {geoError && (
                <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{geoError}</p>
              )}
              <button type="button" onClick={applyManual} className="btn-primary w-full">
                Use these coordinates
              </button>
              <p className="text-[11px] leading-relaxed text-slate-500">
                The timezone is derived from the coordinates automatically.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
