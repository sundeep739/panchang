/**
 * The month calendar view.
 *
 * A grid of days, each showing its tithi, the Moon's phase and any
 * festival. Full and new moons are marked, since most observances hang
 * off them.
 */

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { computePanchangaCached } from '../lib/panchanga/compute'
import { festivalsForMonth } from '../lib/panchanga/festivals'
import { parseISO, todayISO } from '../lib/date'
import { tithiDeva } from '../lib/panchanga/names'
import type { Place } from '../state/usePreferences'
import { MoonDial } from './MoonDial'
import { useI18n } from '../i18n'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`

export function MonthView({
  place,
  date,
  onSelectDate,
  onChangeMonth,
  ayanamsa,
  purnimanta,
  showDevanagari,
}: {
  place: Place
  date: string
  onSelectDate: (iso: string) => void
  /** Move to another month without leaving the calendar. */
  onChangeMonth?: (iso: string) => void
  ayanamsa: 'lahiri' | 'raman' | 'krishnamurti' | 'fagan-bradley' | 'tropical'
  purnimanta: boolean
  hour12: boolean
  showDevanagari: boolean
}) {
  const i18n = useI18n()
  const { t: tr, hi } = i18n
  const showDeva = showDevanagari && !hi
  const { year, month, day: selectedDay } = parseISO(date)
  const [showObservances, setShowObservances] = useState(true)

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay()

  const festivalMap = useMemo(
    () =>
      festivalsForMonth(year, month, {
        latitude: place.latitude,
        longitude: place.longitude,
        zone: place.zone,
        ayanamsa,
      }),
    [year, month, place.latitude, place.longitude, place.zone, ayanamsa],
  )

  const days = useMemo(
    () =>
      Array.from({ length: daysInMonth }, (_, i) => {
        const d = i + 1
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
        const ti = p.tithi.index
        // A short Purnima/Amavasya can fall entirely between two sunrises
        // (a kshaya tithi), so check every tithi the day touches.
        const touches = (n: number) => p.tithis.some((x) => x.index === n)
        return {
          day: d,
          tithi: p.tithi.name,
          tithiDeva: tithiDeva(p.tithi.indexInPaksha, p.tithi.paksha),
          tithiNum: p.tithi.indexInPaksha,
          paksha: p.tithi.paksha,
          isPurnima: ti === 15 || (touches(15) && touches(16)),
          isAmavasya: ti === 30 || (touches(30) && touches(1)),
          isEkadashi: ti === 11 || ti === 26,
          isAdhika: p.masa.isAdhika,
          masa: p.masa.name,
          illumination: p.moonPhase.illumination,
          ageDays: p.moonPhase.ageDays,
          festivals: festivalMap.get(d) ?? [],
        }
      }),
    [year, month, daysInMonth, place.latitude, place.longitude, place.zone, ayanamsa, purnimanta, festivalMap],
  )

  const today = todayISO()
  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  // The lunar months spanned by this Gregorian month, e.g. "Margashirsha – Pausha".
  const masas = [...new Set(days.map((d) => (d.isAdhika ? `${tr('adhik')}${i18n.masa(d.masa)}` : i18n.masa(d.masa))))]

  const shiftMonth = (delta: number) => {
    const m0 = month - 1 + delta
    const y = year + Math.floor(m0 / 12)
    const m = ((m0 % 12) + 12) % 12 + 1
    const d = Math.min(selectedDay, new Date(Date.UTC(y, m, 0)).getUTCDate())
    onChangeMonth?.(iso(y, m, d))
  }

  const highlights = days.filter((d) => d.festivals.some((f) => f.kind !== 'observance'))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label">{masas.join(' – ')}</p>
          <h2 className="heading text-3xl">
            {i18n.month(month)} <span className="text-ink-faint">{i18n.num(year)}</span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <label className="mr-2 flex cursor-pointer items-center gap-2 text-xs text-ink-muted">
            <input
              type="checkbox"
              checked={showObservances}
              onChange={(e) => setShowObservances(e.target.checked)}
              className="h-3.5 w-3.5 accent-saffron-600"
            />
            {tr('monthlyObservances')}
          </label>
          <button type="button" onClick={() => shiftMonth(-1)} className="btn-outline h-9 w-9 p-0" aria-label={tr('prevMonth')}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => shiftMonth(1)} className="btn-outline h-9 w-9 p-0" aria-label={tr('nextMonth')}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="grid grid-cols-7 border-b border-line bg-paper-deep/60">
          {WEEKDAYS.map((d, i) => (
            <div
              key={d}
              className={`py-2 text-center text-[11px] font-semibold uppercase tracking-wider ${
                i === 0 ? 'text-kumkum-600' : 'text-ink-muted'
              }`}
            >
              {i18n.weekdayShort(i)}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((day, i) => {
            if (day === null) {
              return <div key={`empty-${i}`} className="min-h-[84px] border-b border-r border-line/70 bg-paper/50 sm:min-h-[104px]" />
            }
            const info = days[day - 1]
            const cellISO = iso(year, month, day)
            const isSelected = day === selectedDay
            const isToday = cellISO === today
            const major = info.festivals.filter((f) => f.kind !== 'observance')
            const observances = showObservances ? info.festivals.filter((f) => f.kind === 'observance') : []
            const moonDay = info.isPurnima || info.isAmavasya

            return (
              <button
                key={day}
                type="button"
                onClick={() => onSelectDate(cellISO)}
                className={`group relative min-h-[84px] border-b border-r border-line/70 p-1.5 text-left transition sm:min-h-[104px] sm:p-2 ${
                  isSelected
                    ? 'z-10 bg-saffron-50 ring-2 ring-inset ring-saffron-400'
                    : major.length
                      ? 'bg-saffron-50/50 hover:bg-saffron-50'
                      : 'bg-white/60 hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <span
                    className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-sm font-semibold tabular-nums ${
                      isToday ? 'bg-saffron-600 text-white' : i % 7 === 0 ? 'text-kumkum-600' : 'text-ink'
                    }`}
                  >
                    {i18n.num(day)}
                  </span>
                  <span className="flex items-center gap-1">
                    {info.isAdhika && (
                      <span className="rounded bg-night-50 px-1 text-[9px] font-semibold text-night-600" title={tr('adhikaLeap')}>
                        A
                      </span>
                    )}
                    {(moonDay || info.isEkadashi) && (
                      <MoonDial illumination={info.illumination} ageDays={info.ageDays} size={moonDay ? 18 : 14} />
                    )}
                  </span>
                </div>

                <p
                  className={`mt-1 truncate text-[10.5px] font-medium leading-tight sm:text-[11px] ${
                    moonDay ? 'text-night-700' : info.paksha === 'shukla' ? 'text-saffron-800' : 'text-night-600'
                  }`}
                >
                  {moonDay ? (info.isPurnima ? tr('purnima') : tr('amavasya')) : showDevanagari || hi ? info.tithiDeva : info.tithi}
                </p>

                <div className="mt-1 space-y-0.5">
                  {major.slice(0, 2).map((f) => (
                    <p
                      key={f.id}
                      className="truncate rounded bg-gradient-to-r from-saffron-500 to-kumkum-500 px-1 py-px text-[9.5px] font-semibold leading-tight text-white"
                    >
                      {i18n.festivalName(f.name, f.deva)}
                    </p>
                  ))}
                  {major.length > 2 && <p className="text-[9px] font-medium text-saffron-700">{tr('more', { n: major.length - 2 })}</p>}
                  {major.length === 0 &&
                    observances.slice(0, 1).map((f) => (
                      <p key={f.id} className="hidden truncate text-[9.5px] leading-tight text-ink-muted sm:block">
                        {i18n.festivalName(f.name, f.deva)}
                      </p>
                    ))}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-muted">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-saffron-600" /> {tr('shuklaWaxing')}</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-night-500" /> {tr('krishnaWaning')}</span>
        <span className="flex items-center gap-1.5"><MoonDial illumination={1} ageDays={14.8} size={12} /> {tr('legendMoon')}</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-gradient-to-r from-saffron-500 to-kumkum-500" /> {tr('festival')}</span>
      </div>

      {highlights.length > 0 && (
        <div className="card divide-y divide-line">
          <p className="label px-4 pb-2 pt-3">{tr('thisMonth')}</p>
          {highlights.map((d) =>
            d.festivals
              .filter((f) => f.kind !== 'observance')
              .map((f) => (
                <button
                  key={`${d.day}-${f.id}`}
                  type="button"
                  onClick={() => onSelectDate(iso(year, month, d.day))}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-saffron-50/60"
                >
                  <span className="w-8 text-center font-display text-lg font-semibold tabular-nums text-saffron-700">{i18n.num(d.day)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{i18n.festivalName(f.name, f.deva)}</span>
                    {showDeva && <span className="deva block truncate text-xs text-ink-muted">{f.deva}</span>}
                  </span>
                  <span className="text-xs text-ink-muted">{i18n.weekdayShort(new Date(Date.UTC(year, month - 1, d.day)).getUTCDay())}</span>
                </button>
              )),
          )}
        </div>
      )}
    </div>
  )
}
