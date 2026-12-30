/**
 * Angular helpers. All angles in this project are degrees unless suffixed otherwise.
 */

export const DEG = 180 / Math.PI
export const RAD = Math.PI / 180

/** Normalise an angle to [0, 360). */
export function norm360(deg: number): number {
  const r = deg % 360
  return r < 0 ? r + 360 : r
}

/** Normalise an angle to (-180, 180]. */
export function norm180(deg: number): number {
  const r = norm360(deg)
  return r > 180 ? r - 360 : r
}

/**
 * Signed shortest difference between two angles, in (-180, 180].
 *
 * `a - b` reduced to the nearest representative. This is the key to
 * unwrapping a wrapped angle function into a continuous one.
 */
export function angleDelta(a: number, b: number): number {
  return norm180(a - b)
}

/** Normalise to [0, 1). */
export function norm1(x: number): number {
  const r = x % 1
  return r < 0 ? r + 1 : r
}

/**
 * Format a decimal degree value as e.g. "12°34'56"".
 */
export function formatDMS(deg: number, decimals = 0): string {
  const sign = deg < 0 ? '-' : ''
  const abs = Math.abs(deg)
  let d = Math.floor(abs)
  let m = Math.floor((abs - d) * 60)
  let s = (abs - d - m / 60) * 3600
  // Guard against rounding pushing minutes to 60.
  if (Number(s.toFixed(decimals)) >= 60) {
    s = 0
    m += 1
  }
  if (m >= 60) {
    m -= 60
    d += 1
  }
  const sec = decimals > 0 ? s.toFixed(decimals) : String(Math.round(s))
  return `${sign}${d}°${String(m).padStart(2, '0')}'${String(sec).padStart(2, '0')}"`
}

/** Shortest signed difference `a - b`, in (-180, 180]. */
export function angleDiff(a: number, b: number): number {
  return norm180(a - b)
}
