/**
 * Year planner — every day of a year, coloured by how well it suits an
 * activity, so a wedding or a house-entry can be planned months ahead.
 *
 * Months are computed lazily (one at a time as they scroll into the list)
 * because a full year of panchangs is several seconds of work.
 */

import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { planMonth, summarise, type DayClass, type PlannedDay } from '../lib/panchanga/yearPlan'
import type { ActivityId, BirthData, Finding } from '../lib/panchanga/election'
import type { Place } from '../state/usePreferences'
import type { AyanamsaSystem } from '../lib/astro/ayanamsa'
import type { StringKey } from '../i18n/strings'
import { useI18n } from '../i18n'

const CELL: Record<DayClass, string> = {
  excellent: 'bg-emerald-500 text-white hover:bg-emerald-600',
  good: 'bg-emerald-200 text-emerald-950 hover:bg-emerald-300',
  fair: 'bg-amber-100 text-amber-950 hover:bg-amber-200',
  blocked: 'bg-paper-deep text-ink-faint hover:bg-line',
}

const LEGEND: Array<{ cls: DayClass; label: StringKey }> = [
  { cls: 'excellent', label: 'planExcellent' },
  { cls: 'good', label: 'planGood' },
  { cls: 'fair', label: 'planFair' },
  { cls: 'blocked', label: 'planBlocked' },
]

const BLOCK_REASON: Partial<Record<Finding['key'], StringKey>> = {
  kharmas: 'planByKharmas',
  guruAsta: 'planByGuruAsta',
  shukraAsta: 'planByShukraAsta',
  tithiRikta: 'planByTithi',
  tithiAmavasya: 'planByTithi',
  varaAvoid: 'planByVara',
  yogaBlock: 'planByYoga',
  karanaVishti: 'planByVishti',
  kanyaSun: 'planByKanyaSun',
  chaturmas: 'planByChaturmas',
  nakshatraNotMarriage: 'planByNakshatra',
}

function MonthGrid({
  year,
  month,
  days,
  onPick,
  monthName,
  weekdays,
  blockedLabel,
}: {
  year: number
  month: number
  days: PlannedDay[]
  onPick: (iso: string) => void
  monthName: string
  weekdays: string[]
  blockedLabel: (d: PlannedDay) => string
}) {
  const { t, num } = useI18n()
  const s = summarise(days)
  const lead = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()
  return (
    <section className="card p-4" aria-label={monthName}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-ink">{monthName}</h3>
        <p className="text-[11px] text-ink-muted">
          {t('planSummary', { good: num(s.excellent + s.good), blocked: num(s.blocked) })}
        </p>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-ink-muted">
        {weekdays.map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: lead }).map((_, i) => (
          <span key={`pad-${i}`} />
        ))}
        {days.map((d) => (
          <button
            key={d.iso}
            type="button"
            onClick={() => onPick(d.iso)}
            title={`${d.tithi} · ${d.nakshatra} · ${d.cls === 'blocked' ? blockedLabel(d) : `${t('scoreLabel', { n: num(Math.round(d.score)) })}`}`}
            aria-label={`${d.iso} ${d.cls}`}
            className={`flex aspect-square items-center justify-center rounded-lg text-xs font-semibold tabular-nums transition ${CELL[d.cls]}`}
          >
            {num(d.day)}
          </button>
        ))}
      </div>
    </section>
  )
}

export function YearPlanner({
  place,
  ayanamsa,
  activity,
  birth,
  startYear,
  onSelectDate,
}: {
  place: Place
  ayanamsa: AyanamsaSystem
  activity: ActivityId
  birth: BirthData | null
  startYear: number
  onSelectDate: (iso: string) => void
}) {
  const i18n = useI18n()
  const { t, num, hi } = i18n
  const [year, setYear] = useState(startYear)
  // Months are filled in one per tick so the page stays responsive.
  const [ready, setReady] = useState(0)

  const key = `${year}|${place.latitude}|${place.longitude}|${place.zone}|${ayanamsa}|${activity}|${birth?.nakshatra ?? ''}|${birth?.rashi ?? ''}`
  const [cache, setCache] = useState<{ key: string; months: PlannedDay[][] }>({ key, months: [] })

  useEffect(() => {
    setReady(0)
    setCache({ key, months: [] })
    let cancelled = false
    let m = 1
    const step = () => {
      if (cancelled || m > 12) return
      const month = m++
      const planned = planMonth({
        year,
        month,
        latitude: place.latitude,
        longitude: place.longitude,
        zone: place.zone,
        ayanamsa,
        activity,
        birth,
      })
      setCache((c) => (c.key === key ? { key, months: [...c.months, planned] } : c))
      setReady(month)
      window.setTimeout(step, 0)
    }
    window.setTimeout(step, 0)
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const months = cache.key === key ? cache.months : []
  const monthNames = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) =>
        new Intl.DateTimeFormat(hi ? 'hi-IN' : 'en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, i, 1))),
      ),
    [hi],
  )
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => i18n.weekdayShort(i).slice(0, hi ? 3 : 1)), [i18n, hi])

  const blockedLabel = (d: PlannedDay) =>
    d.blockedBy
      .map((k) => BLOCK_REASON[k])
      .filter((k): k is StringKey => Boolean(k))
      .map((k) => t(k))
      .join(', ')

  const total = months.flat()
  const totals = summarise(total)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" className="btn-outline h-9 w-9 p-0" onClick={() => setYear(year - 1)} aria-label={t('prevYear')}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h3 className="font-display text-2xl font-semibold text-ink">{num(year)}</h3>
          <button type="button" className="btn-outline h-9 w-9 p-0" onClick={() => setYear(year + 1)} aria-label={t('nextYear')}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <ul className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted" aria-label={t('planLegend')}>
          {LEGEND.map((l) => (
            <li key={l.cls} className="flex items-center gap-1.5">
              <span className={`h-3 w-3 rounded ${CELL[l.cls].split(' ')[0]}`} />
              {t(l.label)}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-[11px] text-ink-muted">
        {ready < 12
          ? t('planLoading', { n: num(ready) })
          : t('planTotals', { good: num(totals.excellent + totals.good), blocked: num(totals.blocked), total: num(total.length) })}
      </p>
      <p className="text-[11px] text-ink-muted">{t('planNote')}</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {months.map((days, i) => (
          <MonthGrid
            key={`${year}-${i}`}
            year={year}
            month={i + 1}
            days={days}
            onPick={onSelectDate}
            monthName={monthNames[i]}
            weekdays={weekdays}
            blockedLabel={blockedLabel}
          />
        ))}
      </div>
    </div>
  )
}
