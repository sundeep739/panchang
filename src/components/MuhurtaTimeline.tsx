/**
 * The muhurta timeline.
 *
 * A horizontal band spanning the Hindu day (two hours before sunrise →
 * next sunrise) with every window laid on it, a "now" needle when the day
 * is today, and the windows listed beneath grouped by quality.
 */

import { useMemo, useState } from 'react'
import { CircleCheck, CircleX, MoonStar } from 'lucide-react'
import type { Panchanga, TimeWindow } from '../lib/panchanga/types'
import { formatClock } from '../state/usePreferences'
import { QUALITY } from './ui'
import { useI18n } from '../i18n'

export function MuhurtaTimeline({
  panchanga,
  hour12,
  showDevanagari,
  nowJD = null,
}: {
  panchanga: Panchanga
  hour12: boolean
  showDevanagari: boolean
  nowJD?: number | null
}) {
  const i18n = useI18n()
  const { t: tr } = i18n
  const showDeva = showDevanagari && !i18n.hi
  const [selected, setSelected] = useState<string | null>(null)

  // Start before sunrise so Brahma Muhurta and Pratah Sandhya are visible.
  const start = panchanga.sunriseJD - 2 / 24
  const end = panchanga.sunriseJD + 1
  const span = end - start
  const pos = (jd: number) => ((jd - start) / span) * 100

  const windows = useMemo(
    () =>
      panchanga.muhurta
        .filter((w) => w.startJD < end && w.endJD > start)
        .map((w) => ({
          ...w,
          left: ((Math.max(w.startJD, start) - start) / span) * 100,
          width: ((Math.min(w.endJD, end) - Math.max(w.startJD, start)) / span) * 100,
        })),
    [panchanga.muhurta, start, end, span],
  )

  const ticks = useMemo(() => {
    const out: Array<{ left: number; label: string }> = []
    const firstHour = Math.ceil(((start - panchanga.midnightJD) * 24) / 3) * 3
    for (let h = firstHour; h <= 33; h += 3) {
      const jd = panchanga.midnightJD + h / 24
      if (jd < start || jd > end) continue
      out.push({ left: ((jd - start) / span) * 100, label: i18n.num(formatClock(jd, panchanga.zone, hour12)) })
    }
    return out
  }, [start, end, span, panchanga.midnightJD, panchanga.zone, hour12, i18n])

  const clock = (jd: number) => i18n.num(formatClock(jd, panchanga.zone, hour12))
  const showNow = nowJD !== null && nowJD >= start && nowJD <= end
  const sel = windows.find((w) => w.id === selected) ?? null

  // Inauspicious windows sit on the upper lane, the rest on the lower lane,
  // so overlapping windows (e.g. Godhuli and Sayahna Sandhya) stay legible.
  const lane = (w: TimeWindow) => (w.quality === 'inauspicious' ? 'top-1.5' : 'bottom-1.5')

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="relative h-16 overflow-hidden rounded-xl bg-night-900/90">
          {/* Daylight */}
          <div
            className="absolute inset-y-0 bg-gradient-to-r from-saffron-200 via-amber-50 to-saffron-200"
            style={{ left: `${pos(panchanga.sunriseJD)}%`, width: `${pos(panchanga.sunsetJD) - pos(panchanga.sunriseJD)}%` }}
          />
          {windows.map((w) => {
            const isSel = selected === w.id
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelected(isSel ? null : w.id)}
                title={`${i18n.muhurtaName(w.id, w.name, w.deva)}: ${clock(w.startJD)} – ${clock(w.endJD)}`}
                aria-label={`${i18n.muhurtaName(w.id, w.name, w.deva)}, ${clock(w.startJD)} ${tr('to')} ${clock(w.endJD)}`}
                className={`absolute h-6 rounded-md shadow-sm ring-white transition ${lane(w)} ${QUALITY[w.quality].bar} ${
                  isSel ? 'z-20 ring-2' : 'z-10 opacity-85 hover:opacity-100'
                }`}
                style={{ left: `${w.left}%`, width: `${Math.max(w.width, 0.8)}%` }}
              />
            )
          })}
          {showNow && (
            <div className="pointer-events-none absolute inset-y-0 z-30" style={{ left: `${pos(nowJD!)}%` }}>
              <div className="absolute inset-y-0 -ml-px w-0.5 bg-ink" />
              <div className="absolute -top-0.5 -ml-[5px] h-2.5 w-2.5 rounded-full border-2 border-white bg-ink" />
            </div>
          )}
        </div>

        <div className="relative mt-1.5 h-4">
          {ticks.map((tk) => (
            <span
              key={tk.left}
              className="absolute -translate-x-1/2 text-[10px] tabular-nums text-ink-muted"
              style={{ left: `${tk.left}%` }}
            >
              {tk.label}
            </span>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-muted">
          <Legend className="bg-emerald-500" label={tr('auspicious')} />
          <Legend className="bg-kumkum-500" label={tr('avoid')} />
          <Legend className="bg-night-500" label={tr('observance')} />
          {showNow && <Legend className="bg-ink" label={tr('now')} />}
        </div>

        {sel && (
          <div className={`mt-3 animate-fade-up rounded-xl border px-3.5 py-3 ${QUALITY[sel.quality].soft}`}>
            <div className="flex items-baseline justify-between gap-2">
              <p className={`font-semibold ${QUALITY[sel.quality].text}`}>{i18n.muhurtaName(sel.id, sel.name, sel.deva)}</p>
              <p className="text-sm tabular-nums text-ink-soft">
                {clock(sel.startJD)} – {clock(sel.endJD)}
              </p>
            </div>
            {showDeva && sel.deva && <p className="deva text-xs text-ink-muted">{sel.deva}</p>}
            <p className="mt-1 text-sm text-ink-soft">{i18n.muhurtaNote(sel.id, sel.note)}</p>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <WindowList
          title={tr('auspicious')}
          icon={<CircleCheck className="h-4 w-4 text-emerald-600" />}
          items={windows.filter((w) => w.quality === 'auspicious')}
          selected={selected}
          onSelect={setSelected}
          clock={clock}
          showDevanagari={showDevanagari}
          nowJD={nowJD}
        />
        <div className="space-y-4">
          <WindowList
            title={tr('avoid')}
            icon={<CircleX className="h-4 w-4 text-kumkum-600" />}
            items={windows.filter((w) => w.quality === 'inauspicious')}
            selected={selected}
            onSelect={setSelected}
            clock={clock}
            showDevanagari={showDevanagari}
            nowJD={nowJD}
          />
          {windows.some((w) => w.quality === 'neutral') && (
            <WindowList
              title={tr('observanceWindows')}
              icon={<MoonStar className="h-4 w-4 text-night-500" />}
              items={windows.filter((w) => w.quality === 'neutral')}
              selected={selected}
              onSelect={setSelected}
              clock={clock}
              showDevanagari={showDevanagari}
              nowJD={nowJD}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-3 rounded-sm ${className}`} />
      {label}
    </span>
  )
}

function WindowList({
  title,
  icon,
  items,
  selected,
  onSelect,
  clock,
  showDevanagari,
  nowJD,
}: {
  title: string
  icon: React.ReactNode
  items: TimeWindow[]
  selected: string | null
  onSelect: (id: string) => void
  clock: (jd: number) => string
  showDevanagari: boolean
  nowJD: number | null
}) {
  const i18n = useI18n()
  const showDeva = showDevanagari && !i18n.hi
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
        {icon} {title}
      </h3>
      <ul className="space-y-2">
        {items.map((w) => {
          const live = nowJD !== null && w.startJD <= nowJD && nowJD < w.endJD
          const past = nowJD !== null && w.endJD <= nowJD
          return (
            <li key={w.id}>
              <button
                type="button"
                onClick={() => onSelect(w.id)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition ${
                  selected === w.id || live
                    ? QUALITY[w.quality].soft
                    : 'border-line bg-white/80 hover:border-line-strong hover:bg-white'
                } ${past ? 'opacity-55' : ''}`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                    {i18n.muhurtaName(w.id, w.name, w.deva)}
                    {live && (
                      <span className={`chip px-1.5 py-0 text-[10px] uppercase ${QUALITY[w.quality].chip}`}>{i18n.t('now')}</span>
                    )}
                  </span>
                  <span className="shrink-0 text-xs font-medium tabular-nums text-ink-soft">
                    {clock(w.startJD)}–{clock(w.endJD)}
                  </span>
                </div>
                {showDeva && w.deva && <p className="deva text-[11px] text-ink-muted">{w.deva}</p>}
                <p className="mt-0.5 text-xs leading-snug text-ink-muted">{i18n.muhurtaNote(w.id, w.note)}</p>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
