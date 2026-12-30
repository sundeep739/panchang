/**
 * A moon phase dial.
 *
 * The lit region is bounded by the limb (a semicircle) and the terminator
 * (a half-ellipse whose x-radius is r·|cos θ|, θ being the phase angle).
 * Waxing moons are lit on the right, as seen from the northern hemisphere.
 */

export function MoonDial({
  illumination,
  ageDays,
  size = 64,
  label,
}: {
  illumination: number
  /** Days since new moon, 0–29.53; decides waxing vs waning. */
  ageDays: number
  size?: number
  label?: string
}) {
  const r = size / 2 - 3
  const c = size / 2
  const waxing = ageDays < 29.530588853 / 2
  const rx = r * Math.abs(1 - 2 * illumination)

  // The limb on the lit side, then the terminator back to the top. The
  // terminator bulges toward the lit side when less than half is lit.
  const limbSweep = waxing ? 1 : 0
  const termSweep = illumination > 0.5 ? limbSweep : 1 - limbSweep
  const path = `M ${c} ${c - r} A ${r} ${r} 0 0 ${limbSweep} ${c} ${c + r} A ${rx} ${r} 0 0 ${termSweep} ${c} ${c - r} Z`

  const id = `moon-${size}`
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={label ?? `${Math.round(illumination * 100)}% illuminated`}
      className="shrink-0"
    >
      <defs>
        <radialGradient id={`${id}-lit`} cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#f3dfb5" />
        </radialGradient>
      </defs>
      <circle cx={c} cy={c} r={r} fill="#2e2760" />
      {illumination > 0.005 && <path d={path} fill={`url(#${id}-lit)`} />}
      <circle cx={c} cy={c} r={r} fill="none" stroke="rgba(43,33,24,0.15)" strokeWidth="1" />
    </svg>
  )
}
