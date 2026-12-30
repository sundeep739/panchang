/**
 * The festival list — a year calendar of observances.
 */

import { useMemo, useState } from 'react'
import { festivalsFor } from '../lib/panchanga/festivals'
import { parseISO, shiftDate, weekdayName } from '../state/usePreferences'
import type { Place } from '../state/usePreferences'
import { QualityChip } from './ui'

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

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-50">Festivals in {year}</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Computed for {place.name}. Festival dates are determined by the rule each observance is
          stated in — some are anchored to the sunrise tithi, others to a particular muhurta
          window.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'major', 'observance', 'regional'] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              filter === f ? 'bg-white/12 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {f === 'all' ? 'Everything' : f === 'major' ? 'Major' : f === 'observance' ? 'Observances' : 'Regional'}{' '}
            <span className="text-slate-500">({counts[f]})</span>
          </button>
        ))}
      </div>

      {byMonth.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-500">
          Nothing to show for this filter.
        </div>
      ) : (
        <div className="space-y-6">
          {byMonth.map(([month, list]) => (
            <div key={month}>
              <h3 className="mb-2 text-sm font-semibold text-slate-300">{MONTHS[month - 1]}</h3>
              <div className="space-y-1.5">
                {list.map((e) => (
                  <button
                    key={`${e.iso}-${e.id}`}
                    type="button"
                    onClick={() => onSelectDate(e.iso)}
                    className="card card-hover flex w-full items-center gap-3 p-3 text-left"
                  >
                    <div className="w-16 shrink-0 text-center">
                      <p className="text-sm font-semibold tabular-nums text-slate-100">
                        {parseISO(e.iso).day}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {weekdayName(e.iso).slice(0, 3)}
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-100">{e.name}</p>
                      <p className="deva truncate text-[11px] text-saffron-300/70">{e.deva}</p>
                      {e.note && (
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">
                          {e.note}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0">
                      {e.kind === 'major' ? (
                        <QualityChip quality="auspicious">Major</QualityChip>
                      ) : e.kind === 'regional' ? (
                        <QualityChip quality="neutral">{e.region ?? 'Regional'}</QualityChip>
                      ) : (
                        <QualityChip quality="neutral">Observance</QualityChip>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
