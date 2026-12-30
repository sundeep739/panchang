/**
 * The Sun's path across the day, as an arc from sunrise to sunset with the
 * Sun drawn at the current moment. At night the Moon sits below the
 * horizon line instead.
 */

import { formatClock } from '../state/usePreferences'
import { useI18n } from '../i18n'

export function SunArc({
  sunriseJD,
  sunsetJD,
  nowJD,
  zone,
  hour12,
}: {
  sunriseJD: number
  sunsetJD: number
  /** The instant to mark, or null when viewing another day. */
  nowJD: number | null
  zone: string
  hour12: boolean
}) {
  const W = 320
  const H = 132
  const pad = 22
  const baseY = 108
  const peak = 22

  // A quadratic Bézier with its control point chosen so the apex sits at
  // `peak`: the curve's midpoint is (P0 + 2C + P2) / 4.
  const x0 = pad
  const x1 = W - pad
  const ctrlY = 2 * peak - baseY
  const at = (t: number) => {
    const u = 1 - t
    return {
      x: u * u * x0 + 2 * u * t * (W / 2) + t * t * x1,
      y: u * u * baseY + 2 * u * t * ctrlY + t * t * baseY,
    }
  }

  const isDay = nowJD !== null && nowJD >= sunriseJD && nowJD <= sunsetJD
  const t = nowJD === null ? null : Math.min(1, Math.max(0, (nowJD - sunriseJD) / (sunsetJD - sunriseJD)))
  const sun = t !== null && isDay ? at(t) : null

  // The travelled part of the arc, drawn as a polyline of samples.
  const travelled =
    t !== null && isDay
      ? Array.from({ length: 41 }, (_, i) => at((i / 40) * t))
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' ')
      : null

  const noon = at(0.5)
  const i18n = useI18n()
  const clock = (jd: number) => i18n.num(formatClock(jd, zone, hour12))

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={i18n.hi ? 'आज सूर्य का पथ' : "The Sun's path today"}>
      <defs>
        <linearGradient id="arc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffdbab" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffdbab" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="arc-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.55" stopColor="#ffb347" />
          <stop offset="1" stopColor="#ff8010" />
        </radialGradient>
        <radialGradient id="arc-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ff9d3c" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ff9d3c" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path d={`M ${x0} ${baseY} Q ${W / 2} ${ctrlY} ${x1} ${baseY} Z`} fill="url(#arc-sky)" />
      <path
        d={`M ${x0} ${baseY} Q ${W / 2} ${ctrlY} ${x1} ${baseY}`}
        fill="none"
        stroke="#DCCBB0"
        strokeWidth="1.5"
        strokeDasharray="3 4"
      />
      {travelled && (
        <polyline points={travelled} fill="none" stroke="#e8650a" strokeWidth="2.5" strokeLinecap="round" />
      )}

      <line x1={4} x2={W - 4} y1={baseY} y2={baseY} stroke="#DCCBB0" strokeWidth="1" />
      <line x1={noon.x} x2={noon.x} y1={noon.y + 6} y2={baseY} stroke="#ECE1CF" strokeWidth="1" />

      {sun && (
        <g>
          <circle cx={sun.x} cy={sun.y} r="18" fill="url(#arc-glow)" />
          <circle cx={sun.x} cy={sun.y} r="8.5" fill="url(#arc-sun)" stroke="#fff" strokeWidth="1.5" />
        </g>
      )}
      {nowJD !== null && !isDay && (
        <g transform={`translate(${W / 2} ${baseY + 13})`}>
          <circle r="7" fill="#5b4fc4" />
          <circle r="6" cx="3" cy="-2" fill="#FBF6EE" />
        </g>
      )}

      <text x={x0} y={H - 4} textAnchor="start" className="fill-ink-muted text-[10px] font-medium">
        ↑ {clock(sunriseJD)}
      </text>
      <text x={x1} y={H - 4} textAnchor="end" className="fill-ink-muted text-[10px] font-medium">
        {clock(sunsetJD)} ↓
      </text>
      <text x={noon.x} y={noon.y - 6} textAnchor="middle" className="fill-ink-faint text-[9px] font-medium">
        {i18n.hi ? 'मध्याह्न' : 'noon'} {clock((sunriseJD + sunsetJD) / 2)}
      </text>
    </svg>
  )
}
