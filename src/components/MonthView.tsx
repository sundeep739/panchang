/**
 * The month calendar view.
 *
 * A grid of days, each showing its tithi, nakshatra and any festival.
 */

import { useMemo, useState } from 'react'
import { computePanchangaCached } from '../lib/panchanga/compute'
import { festivalsForMonth } from '../lib/panchanga/festivals'
import { parseISO, formatClock } from '../state/usePreferences'
import { tithiDeva } from '../lib/panchanga/names'
import type { Place } from '../state/usePreferences'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export function MonthView({
  place,
  date,
  onSelectDate,
  ayanamsa,
  purnimanta,
  hour12,
  showDevanagari,
}: {
  place: Place
  date: string
  onSelectDate: (iso: string) => void
  ayanamsa: 'lahiri' | 'raman' | 'krishnamurti' | 'fagan-bradley' | 'tropical'
  purnimanta: boolean
  hour12: boolean
  showDevanagari: boolean
}) {
  const { year, month } = parseISO(date)
  const [showObservances, setShowObservances] = useState(true)

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()

  // Compute every day's panchang once.
  const days = useMemo(() => {
    const out: Array<{
      day: number
      tithi: string
      tithiDeva: string
      nakshatra: string
      nakshatraDeva: string
      paksha: 'shukla' | 'krishna'
      isAdhika: boolean
      masa: string
      sunrise: string
      festivals: Array<{ id: string; name: string; kind: string }>
    }> = []

    const festivalMap = festivalsForMonth(year, month, {
      latitude: place.latitude,
      longitude: place.longitude,
      zone: place.zone,
    })

    for (let d = 1; d <= daysInMonth; d++) {
      const p = computePanchangaCached({
        year,
        month,
        day: d,
        latitude: place.latitude,
        longitude: place.longitude,
        zone: place.zone,
        ayanamsa,
        purnimanta,
      })
      const festivals = (festivalMap.get(d) ?? []).filter((f) =>
        showObservances ? true : f.kind === 'major' || f.kind === 'regional',
      )
      out.push({
        day: d,
        tithi: p.tithi.name,
        tithiDeva: tithiDeva(p.tithi.indexInPaksha, p.tithi.paksha),
        nakshatra: p.nakshatra.name,
        nakshatraDeva: p.nakshatra.deva,
        paksha: p.tithi.paksha,
        isAdhika: p.masa.isAdhika,
        masa: p.masa.amantaName,
        sunrise: formatClock(p.sunriseJD, place.zone, hour12),
        festivals,
      })
    }
    return out
  }, [
    year,
    month,
    daysInMonth,
    place.latitude,
    place.longitude,
    place.zone,
    ayanamsa,
    purnimanta,
    showObservances,
    hour12,
  ])

  const selectedDay = parseISO(date).day
  const todayISO = new Date().toISOString().slice(0, 10)

  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-50">
            {MONTHS[month - 1]} {year}
          </h2>
          <p className="text-xs text-slate-500">{place.name}</p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-400">
          <input
            type="checkbox"
            checked={showObservances}
            onChange={(e) => setShowObservances(e.target.checked)}
            className="h-3.5 w-3.5 accent-saffron-500"
          />
          Show monthly observances
        </label>
      </div>

      <div className="card overflow-hidden">
        <div className="grid grid-cols-7 border-b border-white/10 bg-white/[0.03]">
          {WEEKDAYS.map((d, i) => (
            <div
              key={d}
              className={`px-1 py-2 text-center text-[11px] font-semibold uppercase tracking-wider ${
                i === 0 || i === 6 ? 'text-rose-400/80' : 'text-slate-400'
              }`}
            >
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((day, i) => {
            if (day === null) {
              return <div key={`empty-${i}`} className="min-h-[92px] border-b border-r border-white/5" />
            }
            const info = days[day - 1]
            const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const isSelected = day === selectedDay
            const isToday = iso === todayISO
            const majorFestivals = info.festivals.filter((f) => f.kind !== 'observance')

            return (
              <button
                key={day}
                type="button"
                onClick={() => onSelectDate(iso)}
                className={`min-h-[92px] border-b border-r border-white/5 p-1.5 text-left align-top transition hover:bg-white/[0.05] ${
                  isSelected ? 'bg-saffron-500/10 ring-1 ring-inset ring-saffron-500/40' : ''
                }`}
              >
                <div className="flex items-baseline justify-between gap-1">
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      isToday
                        ? 'text-saffron-300'
                        : isSelected
                          ? 'text-saffron-200'
                          : 'text-slate-300'
                    }`}
                  >
                    {day}
                  </span>
                  {info.isAdhika && (
                    <span
                      className="rounded bg-violet-500/20 px-1 text-[9px] font-medium text-violet-300"
                      title="Adhika (leap) month"
                    >
                      A
                    </span>
                  )}
                </div>

                <div className="mt-0.5 space-y-0.5">
                  <p
                    className={`truncate text-[11px] leading-tight ${
                      info.paksha === 'shukla' ? 'text-amber-200/90' : 'text-indigo-200/80'
                    }`}
                  >
                    {showDevanagari ? info.tithiDeva : info.tithi}
                  </p>
                  <p className="truncate text-[10px] leading-tight text-slate-500">
                    {showDevanagari ? info.nakshatraDeva : info.nakshatra}
                  </p>
                </div>

                {majorFestivals.length > 0 && (
                  <div className="mt-1 space-y-0.5">
                    {majorFestivals.slice(0, 2).map((f) => (
                      <p
                        key={f.id}
                        className="truncate rounded bg-saffron-500/20 px-1 text-[9px] font-medium leading-tight text-saffron-200"
                      >
                        {f.name}
                      </p>
                    ))}
                    {majorFestivals.length > 2 && (
                      <p className="text-[9px] text-saffron-300/70">
                        +{majorFestivals.length - 2} more
                      </p>
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-200/90" /> Shukla paksha
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-indigo-200/80" /> Krishna paksha
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-violet-400" /> Adhika (leap) month
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-saffron-400" /> Festival
        </span>
      </div>
    </div>
  )
}
