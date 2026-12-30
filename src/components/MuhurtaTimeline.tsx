/**
 * The muhurta timeline.
 *
 * A horizontal bar spanning the day (sunrise → next sunrise) with the
 * inauspicious windows overlaid, plus a list of the auspicious ones.
 */

import { useMemo, useState } from 'react'
import type { Panchanga } from '../lib/panchanga/types'
import { formatClock } from '../state/usePreferences'

const QUALITY_STYLE = {
  auspicious: {
    bar: 'bg-emerald-400/70 border-emerald-300/40',
    dot: 'bg-emerald-400',
  },
  inauspicious: {
    bar: 'bg-rose-500/60 border-rose-400/40',
    dot: 'bg-rose-400',
  },
  neutral: {
    bar: 'bg-slate-400/50 border-slate-300/30',
    dot: 'bg-slate-300',
  },
} as const

export function MuhurtaTimeline({
  panchanga,
  hour12,
  showDevanagari,
}: {
  panchanga: Panchanga
  hour12: boolean
  showDevanagari: boolean
}) {
  const [selected, setSelected] = useState<string | null>(null)

  // The timeline must start *before* sunrise, because two of the most
  // important windows — Brahma Muhurta and Pratah Sandhya — sit in the
  // pre-dawn twilight. We start two hours before sunrise and run to the
  // next sunrise, so the whole Hindu day is shown.
  const start = panchanga.sunriseJD - 2 / 24
  const end = panchanga.sunriseJD + 1
  const span = end - start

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

  const auspicious = windows.filter((w) => w.quality === 'auspicious')
  const inauspicious = windows.filter((w) => w.quality === 'inauspicious')
  const neutral = windows.filter((w) => w.quality === 'neutral')

  // The hour ticks, positioned by clock time rather than by index.
  const ticks = useMemo(() => {
    const out: Array<{ left: number; label: string }> = []
    // Walk the timeline in 2-hour steps, aligned to the local clock.
    const firstHour = Math.ceil(((start - panchanga.midnightJD) * 24) / 2) * 2
    for (let h = firstHour; h <= 28; h += 2) {
      const jd = panchanga.midnightJD + h / 24
      if (jd < start || jd > end) continue
      out.push({
        left: ((jd - start) / span) * 100,
        label: formatClock(jd, panchanga.zone, hour12),
      })
    }
    return out
  }, [start, end, span, panchanga.midnightJD, panchanga.zone, hour12])

  const clock = (jd: number) => formatClock(jd, panchanga.zone, hour12)

  return (
    <div className="space-y-4">
      {/* The bar */}
      <div className="card p-4">
        <div className="relative h-11 overflow-hidden rounded-xl bg-white/[0.04]">
          {/* Daylight band */}
          <div
            className="absolute inset-y-0 bg-gradient-to-r from-amber-400/10 via-amber-300/15 to-amber-400/10"
            style={{
              left: `${((panchanga.sunsetJD - start) / span) * 100}%`,
              width: `${((panchanga.sunsetJD - panchanga.sunriseJD) / span) * 100}%`,
            }}
          />
          {/* Sunrise / sunset markers */}
          <div className="absolute inset-y-0 w-px bg-amber-300/50" style={{ left: '0%' }} />
          <div
            className="absolute inset-y-0 w-px bg-amber-300/50"
            style={{ left: `${((panchanga.sunsetJD - start) / span) * 100}%` }}
          />

          {windows.map((w) => {
            const style = QUALITY_STYLE[w.quality]
            const isSelected = selected === w.id
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelected(isSelected ? null : w.id)}
                title={`${w.name}: ${clock(w.startJD)} – ${clock(w.endJD)}`}
                className={`range-bar border transition-all ${
                  style.bar
                } ${isSelected ? 'z-20 scale-y-125 ring-2 ring-white/40' : 'z-10 hover:scale-y-110'}`}
                style={{ left: `${w.left}%`, width: `${Math.max(w.width, 0.6)}%` }}
                aria-label={`${w.name}, ${clock(w.startJD)} to ${clock(w.endJD)}`}
              />
            )
          })}

          {/* Hour ticks */}
          {ticks.map((t) => (
            <div
              key={t.left}
              className="absolute bottom-0 h-1.5 w-px bg-white/10"
              style={{ left: `${t.left}%` }}
            />
          ))}
        </div>

        <div className="relative mt-1.5 h-4">
          {ticks.map((t) => (
            <span
              key={t.left}
              className="absolute -translate-x-1/2 text-[10px] tabular-nums text-slate-500"
              style={{ left: `${t.left}%` }}
            >
              {t.label}
            </span>
          ))}
        </div>
      </div>

      {/* The window list */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Auspicious
          </h3>
          <ul className="space-y-1.5">
            {auspicious.map((w) => (
              <li key={w.id}>
                <button
                  type="button"
                  onClick={() => setSelected(w.id)}
                  className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                    selected === w.id
                      ? 'border-emerald-400/40 bg-emerald-500/10'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-slate-100">{w.name}</span>
                    <span className="shrink-0 text-xs tabular-nums text-slate-400">
                      {clock(w.startJD)}–{clock(w.endJD)}
                    </span>
                  </div>
                  {showDevanagari && w.deva && (
                    <p className="deva text-[11px] text-slate-500">{w.deva}</p>
                  )}
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{w.note}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span className="h-2 w-2 rounded-full bg-rose-400" /> Inauspicious
          </h3>
          <ul className="space-y-1.5">
            {inauspicious.map((w) => (
              <li key={w.id}>
                <button
                  type="button"
                  onClick={() => setSelected(w.id)}
                  className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                    selected === w.id
                      ? 'border-rose-400/40 bg-rose-500/10'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-slate-100">{w.name}</span>
                    <span className="shrink-0 text-xs tabular-nums text-slate-400">
                      {clock(w.startJD)}–{clock(w.endJD)}
                    </span>
                  </div>
                  {showDevanagari && w.deva && (
                    <p className="deva text-[11px] text-slate-500">{w.deva}</p>
                  )}
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{w.note}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {neutral.length > 0 && (
        <div>
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span className="h-2 w-2 rounded-full bg-slate-300" /> Observance windows
          </h3>
          <div className="flex flex-wrap gap-2">
            {neutral.map((w) => (
              <div key={w.id} className="card px-3 py-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-slate-100">{w.name}</span>
                  <span className="text-xs tabular-nums text-slate-400">
                    {clock(w.startJD)}–{clock(w.endJD)}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">{w.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
