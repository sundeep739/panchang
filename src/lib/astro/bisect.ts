/**
 * Root finding for angular boundary crossings.
 *
 * The panchang's most important quantities — when a tithi ends, when a
 * nakshatra ends, when the Sun enters a new rashi — are instants at which
 * some angle crosses a fixed threshold. There is no closed form, but the
 * functions involved are smooth and monotonically increasing over the
 * relevant window, so a bracketed bisection converges fast and robustly.
 *
 * Bisection is used rather than Newton-Raphson deliberately: it cannot
 * diverge, and the "monotonic" assumption holds over a single tithi
 * (elongation grows at 11–14°/day) or a single nakshatra (the Moon moves
 * ~13.2°/day).
 */

/** Tolerance in days for the bisection bracket. 1e-8 days ≈ 0.9 ms. */
const TOLERANCE_DAYS = 1e-8

/** Maximum bisection iterations (guards against a non-converging bracket). */
const MAX_ITERATIONS = 200

export interface BisectResult {
  /** Julian Day of the crossing. */
  jd: number
  /** True if a crossing was found within the bracket. */
  found: boolean
  /** Number of iterations used. */
  iterations: number
}

/**
 * Find the Julian Day at which `fn` crosses `target`, within the bracket
 * [lo, hi] (lo < hi).
 *
 * The caller must supply a *continuous* function and a bracket in which the
 * target is actually crossed — i.e. `target` lies between `fn(lo)` and
 * `fn(hi)`. If it does not, the function reports `found: false` rather than
 * returning a wrong answer.
 *
 * @param fn     Continuous angle function of Julian Day (UT), in degrees.
 * @param lo     Start of the search bracket (inclusive).
 * @param hi     End of the search bracket (inclusive).
 * @param target The angle value we are looking for, in degrees.
 */
export function bisectCrossing(
  fn: (jd: number) => number,
  lo: number,
  hi: number,
  target: number,
): BisectResult {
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
