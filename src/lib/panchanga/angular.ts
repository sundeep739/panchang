/**
 * Solving for angular boundary crossings.
 *
 * The core problem: a longitude is a circle. λ = 359.9° and λ = 0.1° are
 * 0.2° apart, not 359.8°. But the quantity we need to solve for — "when
 * does the elongation next reach 360°?" — lives on an *unwrapped* line where
 * the value keeps increasing past 360° into 370°, 380° and so on.
 *
 * The approach here has two parts:
 *
 *  1. **Pick the right occurrence of the target.** The target boundary
 *     (e.g. "360°") occurs at infinitely many points on the circle. We want
 *     the first one *ahead* of us, which is `value + forwardDistance` where
 *     `forwardDistance` is how far ahead the target lies, in [0, 360).
 *
 *  2. **Unwrap the function locally.** Over a search window short enough
 *     that the function varies by less than 180°, the wrapped function can be
 *     made continuous by expressing it as `reference + signedDifference`.
 *     This is what makes the bisection valid: a continuous, monotonic
 *     function crossing a fixed value has exactly one root, and bisection
 *     finds it without the risk of Newton-Raphson diverging.
 *
 * Every search window in this project is chosen so the function's total
 * variation stays well under 180° (a tithi end is ≤ 30 h ≈ 16° of
 * elongation; a nakshatra end is ≤ 3 d ≈ 40° of lunar motion).
 */

import { norm360, angleDelta } from '../astro/angle'

/** Tolerance in days for the bisection bracket. 1e-8 days ≈ 0.9 ms. */
const TOLERANCE_DAYS = 1e-8

/** Maximum bisection iterations (guards against a non-converging bracket). */
const MAX_ITERATIONS = 200

export interface CrossingResult {
  /** Julian Day of the crossing. */
  jd: number
  /** True if a crossing was found within the bracket. */
  found: boolean
  /** Number of iterations used. */
  iterations: number
}

/**
 * The forward distance from `value` to the next occurrence of `target`,
 * in [0, 360).
 */
export function forwardDistance(value: number, target: number): number {
  return ((target - value) % 360 + 360) % 360
}

/**
 * The backward distance from `value` to the previous occurrence of `target`,
 * in [0, 360).
 */
export function backwardDistance(value: number, target: number): number {
  return ((value - target) % 360 + 360) % 360
}

/**
 * Make a wrapped angle function continuous around a reference point.
 *
 * The result equals `fn(reference)` at the reference and varies smoothly
 * (without jumps) for as long as the true variation stays under 180°.
 */
export function unwrap(fn: (jd: number) => number, reference: number) {
  const ref = fn(reference)
  return (jd: number): number => ref + angleDelta(fn(jd), ref)
}

/**
 * Find the first instant *after* `jd0` at which `fn` reaches `target`.
 *
 * @param fn      Wrapped angle function of Julian Day (UT), in degrees.
 * @param jd0     The instant we start from.
 * @param target  The boundary we are heading toward, in degrees.
 * @param maxDays How far forward to search.
 */
export function findForwardCrossing(
  fn: (jd: number) => number,
  jd0: number,
  target: number,
  maxDays: number,
): CrossingResult {
  const valueAtStart = fn(jd0)
  // The occurrence we want is the first one ahead of us.
  const shiftedTarget = valueAtStart + forwardDistance(valueAtStart, target)
  const continuous = unwrap(fn, jd0)

  return bisectContinuous(continuous, jd0, jd0 + maxDays, shiftedTarget)
}

/**
 * Find the instant at which `fn` most recently *left* `target`, searching
 * backward from `jd0`.
 *
 * @param fn      Wrapped angle function of Julian Day (UT), in degrees.
 * @param jd0     The instant we start from.
 * @param target  The boundary we came from, in degrees.
 * @param maxDays How far back to search.
 */
export function findBackwardCrossing(
  fn: (jd: number) => number,
  jd0: number,
  target: number,
  maxDays: number,
): CrossingResult {
  const valueAtStart = fn(jd0)
  // The occurrence we want is the most recent one *behind* us.
  const shiftedTarget = valueAtStart - backwardDistance(valueAtStart, target)
  const continuous = unwrap(fn, jd0)

  return bisectContinuous(continuous, jd0 - maxDays, jd0, shiftedTarget)
}

/** Plain bisection on a continuous function, bracket [lo, hi]. */
function bisectContinuous(
  fn: (jd: number) => number,
  lo: number,
  hi: number,
  target: number,
): CrossingResult {
  let flo = fn(lo) - target
  let fhi = fn(hi) - target

  if (flo === 0) return { jd: lo, found: true, iterations: 0 }
  if (fhi === 0) return { jd: hi, found: true, iterations: 0 }
  if (flo * fhi > 0) return { jd: hi, found: false, iterations: 0 }

  let iterations = 0
  for (; iterations < MAX_ITERATIONS; iterations++) {
    const mid = (lo + hi) / 2
    const fmid = fn(mid) - target
    if (fmid === 0) return { jd: mid, found: true, iterations }
    if (flo * fmid < 0) {
      hi = mid
      fhi = fmid
    } else {
      lo = mid
      flo = fmid
    }
    if (hi - lo < TOLERANCE_DAYS) break
  }
  return { jd: (lo + hi) / 2, found: true, iterations }
}

/**
 * Every span (tithi, karana, nakshatra, …) overlapping [fromJD, toJD], in
 * chronological order. `at(jd)` returns the span running at `jd`; spans are
 * de-duplicated by `id`. `maxSpans` guards against a runaway loop.
 */
export function spansBetween<T extends { endJD: number }>(
  fromJD: number,
  toJD: number,
  at: (jd: number) => T,
  id: (span: T) => number,
  maxSpans: number,
): T[] {
  const out: T[] = []
  const seen = new Set<number>()
  let cursor = fromJD
  for (let guard = 0; guard < maxSpans; guard++) {
    const span = at(cursor)
    if (!seen.has(id(span))) {
      seen.add(id(span))
      out.push(span)
    }
    if (span.endJD >= toJD) break
    cursor = span.endJD + 1e-9
  }
  return out
}

/**
 * The next boundary of an evenly-divided circle at or after `current`.
 */
export function nextBoundary(current: number, span: number): number {
  return (Math.floor(current / span) + 1) * span
}

/** The boundary of the segment containing `current`. */
export function currentBoundary(current: number, span: number): number {
  return Math.floor(current / span) * span
}

export { norm360 }
