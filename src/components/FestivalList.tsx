/**
 * The festival list — a year calendar of observances.
 */

import { useMemo, useState } from 'react'
import { festivalsFor } from '../lib/panchanga/festivals'
import { parseISO, shiftDate, weekdayName, todayISO } from '../state/usePreferences'
import type { Place } from '../state/usePreferences'
import { Segmented, EmptyState } from './ui'

type Filter = 'all' | 'major' | 'observance' | 'regional'

export function FestivalList({
  place,
  date,
  onSelectDate,
  ayanamsa,
  purnimanta,
}: {
  place: Place
  date: string
  onSelectDate: (iso: string) => void
  ayanamsa: 'lahiri' | 'raman' | 'krishnamurti' | 'fagan-bradley' | 'tropical'
  purnimanta: boolean
}) {
  const [filter, setFilter] = useState<Filter>('major')
  const { year } = parseISO(date)

  const events = useMemo(() => {
    const out: Array<{
      iso: string
      id: string
      name: string
      deva: string
      kind: string
      note?: string
      region?: string
    }> = []

    // Scan the whole year, day by day.
    for (let i = 0; i < 366; i++) {
      const iso = shiftDate(`${year}-01-01`, i)
      const d = parseISO(iso)
      if (d.year !== year) break

      const festivals = festivalsFor({
        year: d.year,
        month: d.month,
        day: d.day,
        latitude: place.latitude,
        longitude: place.longitude,
        zone: place.zone,
        ayanamsa,
        purnimanta,
      })

      for (const f of festivals) {
        out.push({
          iso,
          id: f.id,
          name: f.name,
          deva: f.deva,
          kind: f.kind,
          note: f.note,
          region: f.region,
        })
      }
    }
    return out
  }, [year, place.latitude, place.longitude, place.zone, ayanamsa, purnimanta])

  const filtered = events.filter((e) => {
    if (filter === 'all') return true
    if (filter === 'major') return e.kind === 'major'
    if (filter === 'observance') return e.kind === 'observance'
    return e.kind === 'regional'
  })

  // Group by month.
  const byMonth = useMemo(() => {
    const groups = new Map<number, typeof filtered>()
    for (const e of filtered) {
      const m = parseISO(e.iso).month
      const list = groups.get(m) ?? []
      list.push(e)
      groups.set(m, list)
    }
    return [...groups.entries()].sort((a, b) => a[0] - b[0])
  }, [filtered])

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]

  const counts = {
    all: events.length,
    major: events.filter((e) => e.kind === 'major').length,
    observance: events.filter((e) => e.kind === 'observance').length,
    regional: events.filter((e) => e.kind === 'regional').length,
  }

  const today = todayISO()
  const daysFrom = (iso: string) =>
    Math.round((Date.parse(iso) - Date.parse(today)) / 86400000)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="heading text-3xl">Festivals in {year}</h2>
          <p className="mt-1 max-w-xl text-sm text-ink-muted">
            Computed for {place.name}, each from the rule it is stated in — some by the sunrise
            tithi, others by a particular muhurta window.
          </p>
        </div>
        <Segmented
          options={(['major', 'regional', 'observance', 'all'] as Filter[]).map((f) => ({
            value: f,
            label: (
              <>
                {f === 'all' ? 'All' : f === 'major' ? 'Major' : f === 'observance' ? 'Monthly' : 'Regional'}{' '}
                <span className="text-ink-faint">{counts[f]}</span>
              </>
            ),
          }))}
          value={filter}
          onChange={setFilter}
        />
      </div>

      {byMonth.length === 0 ? (
        <EmptyState>Nothing to show for this filter.</EmptyState>
      ) : (
        <div className="space-y-7">
          {byMonth.map(([month, list]) => (
            <section key={month}>
              <h3 className="mb-2.5 flex items-center gap-3 font-display text-lg font-semibold text-ink">
                {MONTHS[month - 1]}
                <span className="h-px flex-1 bg-line" />
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {list.map((e) => {
                  const away = daysFrom(e.iso)
                  const past = away < 0
                  return (
                    <button
                      key={`${e.iso}-${e.id}`}
                      type="button"
                      onClick={() => onSelectDate(e.iso)}
                      className={`card card-hover flex w-full items-center gap-3.5 p-3 text-left ${past ? 'opacity-60' : ''}`}
                    >
                      <div
                        className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl ${
                          e.kind === 'major'
                            ? 'bg-gradient-to-br from-saffron-500 to-kumkum-500 text-white'
                            : e.kind === 'regional'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-night-50 text-night-700'
                        }`}
                      >
                        <span className="font-display text-xl font-semibold leading-none">{parseISO(e.iso).day}</span>
                        <span className="mt-0.5 text-[10px] font-semibold uppercase opacity-80">
                          {weekdayName(e.iso).slice(0, 3)}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-semibold text-ink">{e.name}</p>
                          {e.kind === 'regional' && e.region && (
                            <span className="chip shrink-0 bg-amber-50 px-1.5 py-0 text-[10px] text-amber-800 ring-1 ring-amber-200">{e.region}</span>
                          )}
                        </div>
                        <p className="deva truncate text-xs text-saffron-700">{e.deva}</p>
                        {e.note && <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-muted">{e.note}</p>}
                      </div>
                      {away >= 0 && away <= 60 && (
                        <span className="shrink-0 rounded-full bg-paper-deep px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                          {away === 0 ? 'Today' : away === 1 ? 'Tomorrow' : `${away}d`}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}