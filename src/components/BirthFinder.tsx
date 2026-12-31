/**
 * "Find my birth nakshatra and moon sign" — from date, time and place of birth.
 */

import { useMemo, useState } from 'react'
import { LocationPicker } from './LocationPicker'
import { useI18n } from '../i18n'
import { birthMoon } from '../lib/panchanga/birth'
import { NAKSHATRAS, RASHIS } from '../lib/panchanga/names'
import type { AyanamsaSystem } from '../lib/astro/ayanamsa'
import type { City } from '../lib/location/cities'
import type { Place } from '../state/usePreferences'

const DEFAULT_BIRTH_PLACE: Place = {
  name: 'New Delhi',
  state: 'Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  zone: 'Asia/Kolkata',
}

function cityToPlace(city: City): Place {
  return {
    name: city.name,
    state: city.state,
    country: city.country,
    latitude: city.latitude,
    longitude: city.longitude,
    zone: city.zone ?? 'Asia/Kolkata',
  }
}

export function BirthFinder({
  ayanamsa,
  defaultPlace,
  onApply,
}: {
  ayanamsa: AyanamsaSystem
  defaultPlace?: Place
  onApply: (nakshatra: number, rashi: number) => void
}) {
  const i18n = useI18n()
  const { t: tr, hi } = i18n
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [place, setPlace] = useState<Place>(defaultPlace ?? DEFAULT_BIRTH_PLACE)
  const [applied, setApplied] = useState(false)

  const result = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null
    const [year, month, day] = date.split('-').map(Number)
    const [hour, minute] = time.split(':').map(Number)
    return birthMoon({ year, month, day, hour, minute, zone: place.zone, ayanamsa })
  }, [date, time, place.zone, ayanamsa])

  const nak = result ? NAKSHATRAS[result.nakshatra - 1] : null
  const rashi = result ? RASHIS[result.rashi] : null

  return (
    <div className="mt-3 rounded-xl bg-paper-deep/60 p-3">
      <p className="text-xs font-semibold text-ink">{tr('birthFindTitle')}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <label className="text-xs text-ink-muted">
          {tr('birthDate')}
          <input
            type="date"
            value={date}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => {
              setDate(e.target.value)
              setApplied(false)
            }}
            className="mt-1 block w-full rounded-lg border border-line bg-white px-2 py-1.5 text-sm text-ink"
          />
        </label>
        <label className="text-xs text-ink-muted">
          {tr('birthTime')}
          <input
            type="time"
            value={time}
            onChange={(e) => {
              setTime(e.target.value)
              setApplied(false)
            }}
            className="mt-1 block w-full rounded-lg border border-line bg-white px-2 py-1.5 text-sm text-ink"
          />
        </label>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-muted">{tr('birthPlace')}</span>
        <LocationPicker
          place={place}
          onSelectCity={(c) => {
            setPlace(cityToPlace(c))
            setApplied(false)
          }}
          onSelectPlace={(p) => {
            setPlace(p)
            setApplied(false)
          }}
        />
      </div>
      <p className="mt-1 text-[11px] text-ink-muted">{tr('birthPlaceHint')}</p>

      {result && nak && rashi ? (
        <div className="mt-3 rounded-lg border border-saffron-200 bg-white px-3 py-2.5">
          <p className="text-sm text-ink">
            <span className="text-ink-muted">{tr('birthNakshatra')}: </span>
            <span className="font-semibold">
              {hi ? nak.deva : nak.name} · {tr('padaN', { n: result.pada })}
            </span>
          </p>
          <p className="mt-0.5 text-sm text-ink">
            <span className="text-ink-muted">{tr('birthRashi')}: </span>
            <span className="font-semibold">{hi ? rashi.deva : rashi.name}</span>
          </p>
          {result.nearBoundary && (
            <p className="mt-2 rounded-lg bg-kumkum-50 px-2.5 py-1.5 text-[11px] leading-relaxed text-kumkum-700">
              {tr('birthBoundaryWarn')}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              onApply(result.nakshatra, result.rashi)
              setApplied(true)
            }}
            className="btn-primary mt-2 text-xs"
          >
            {applied ? tr('birthApplied') : tr('birthUse')}
          </button>
        </div>
      ) : (
        <p className="mt-2 text-[11px] text-ink-muted">{tr('birthFindHint')}</p>
      )}
    </div>
  )
}
