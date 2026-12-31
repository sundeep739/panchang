/**
 * The festival list — a year calendar of observances.
 */

import { useMemo, useState } from 'react'
import { useIncremental } from '../state/useIncremental'
import { festivalsFor } from '../lib/panchanga/festivals'
import { parseISO, shiftDate, weekdayShort, todayISO } from '../lib/date'
import type { Place } from '../state/usePreferences'
import { Segmented, EmptyState } from './ui'
import { useI18n } from '../i18n'
import type { AyanamsaSystem } from '../lib/astro/ayanamsa'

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
  ayanamsa: AyanamsaSystem
  purnimanta: boolean
}) {
  const i18n = useI18n()
  const { t: tr, hi } = i18n
  const [filter, setFilter] = useState<Filter>('major')
  const { year } = parseISO(date)

  type Event = {
    iso: string
    id: string
    name: string
    deva: string
    kind: string
    note?: string
    region?: string
  }

  // The whole year is scanned day by day; a couple of weeks per tick keeps
  // the page responsive while it fills in.
  const yearStart = `${year}-01-01`
  const daysInYear = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000
  const scan = useIncremental<Event[]>(
    [year, place.latitude, place.longitude, place.zone, ayanamsa, purnimanta].join('|'),
    daysInYear,
    (i) => {
      const iso = shiftDate(yearStart, i)
      const d = parseISO(iso)
      return festivalsFor({
        year: d.year,
        month: d.month,
        day: d.day,
        latitude: place.latitude,
        longitude: place.longitude,
        zone: place.zone,
        ayanamsa,
        purnimanta,
      }).map((f) => ({ iso, id: f.id, name: f.name, deva: f.deva, kind: f.kind, note: f.note, region: f.region }))
    },
    16,
  )
  const events = useMemo(() => scan.items.flat(), [scan.items])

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
          <h2 className="heading text-3xl">{tr('festivalsIn', { year })}</h2>
          <p className="mt-1 max-w-xl text-sm text-ink-muted">
            {tr('festivalsSub', { place: place.name })}
          </p>
        </div>
        <Segmented
          options={(['major', 'regional', 'observance', 'all'] as Filter[]).map((f) => ({
            value: f,
            label: (
              <>
                {f === 'all' ? tr('fAll') : f === 'major' ? tr('fMajor') : f === 'observance' ? tr('fMonthly') : tr('fRegional')}{' '}
                <span className="text-ink-faint">{i18n.num(counts[f])}</span>
              </>
            ),
          }))}
          value={filter}
          onChange={setFilter}
        />
      </div>

      {!scan.done && (
        <p className="text-[11px] text-ink-muted" aria-live="polite">
          {tr('festivalsLoading', { n: i18n.num(scan.items.length), total: i18n.num(daysInYear) })}
        </p>
      )}

      {byMonth.length === 0 && scan.done ? (
        <EmptyState>{tr('nothingToShow')}</EmptyState>
      ) : (
        <div className="space-y-7">
          {byMonth.map(([month, list]) => (
            <section key={month}>
              <h3 className="mb-2.5 flex items-center gap-3 font-display text-lg font-semibold text-ink">
                {i18n.month(month)}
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
                        <span className="font-display text-xl font-semibold leading-none">{i18n.num(parseISO(e.iso).day)}</span>
                        <span className="mt-0.5 text-[10px] font-semibold uppercase opacity-80">
                          {weekdayShort(e.iso, i18n)}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-semibold text-ink">{i18n.festivalName(e.name, e.deva)}</p>
                          {e.kind === 'regional' && e.region && (
                            <span className="chip shrink-0 bg-amber-50 px-1.5 py-0 text-[10px] text-amber-800 ring-1 ring-amber-200">{i18n.region(e.region)}</span>
                          )}
                        </div>
                        {!hi && <p className="deva truncate text-xs text-saffron-700">{e.deva}</p>}
                        {e.note && <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-muted">{i18n.festivalNote(e.id, e.note)}</p>}
                      </div>
                      {away >= 0 && away <= 60 && (
                        <span className="shrink-0 rounded-full bg-paper-deep px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                          {away === 0 ? tr('today') : away === 1 ? tr('tomorrow') : `${i18n.num(away)}${hi ? ' दिन' : 'd'}`}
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