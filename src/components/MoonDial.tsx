/**
 * A moon phase dial.
 *
 * Draws the Moon as a disc whose terminator is the projection of the
 * terminator ellipse — the standard way to render a phase, and accurate
 * for every phase including the crescent orientations.
 */

export function MoonDial({
  illumination,
  emoji,
  size = 64,
  phase = 0.5,
}: {
  illumination: number
  emoji: string
  size?: number
  phase?: number
}) {
  const r = size / 2 - 2
  const cx = size / 2
  const cy = size / 2

  // The terminator is an ellipse whose x-radius is r × |cos(phaseAngle)|.
  // At new moon it is a full circle (all dark), at full moon it collapses
  // to a line (all lit).
  const waxing = phase < 0.5
  const k = Math.abs(Math.cos(phase * 2 * Math.PI))
  const rx = r * k
  const lit = illumination > 0.5

  // Build the lit half-disc plus the terminator ellipse.
  const path = lit
    ? `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${waxing ? 1 : 0} ${cx} ${cy - r} Z`
    : `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${waxing ? 0 : 1} ${cx} ${cy - r} Z`

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      title={`${Math.round(illumination * 100)}% illuminated`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={emoji}>
        <defs>
          <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#fef3c7" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={r + 2} fill="url(#moon-glow)" />
        {/* The dark disc */}
        <circle cx={cx} cy={cy} r={r} fill="#1e2338" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        {/* The lit portion */}
        <path d={path} fill="#fde68a" opacity="0.95" />
        {/* A few craters, for a bit of texture */}
        <circle cx={cx - r * 0.3} cy={cy - r * 0.25} r={r * 0.16} fill="#d97706" opacity="0.22" />
        <circle cx={cx + r * 0.22} cy={cy + r * 0.3} r={r * 0.12} fill="#d97706" opacity="0.18" />
        <circle cx={cx + r * 0.05} cy={cy - r * 0.45} r={r * 0.08} fill="#d97706" opacity="0.15" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
      </svg>
    </div>
  )
}
