/**
 * The festival engine.
 *
 * Given a panchang, decide which festivals fall on that day.
 *
 * The rules fall into two groups:
 *   - **Simple predicates** — "tithi N of paksha P in masa M, not in an
 *     Adhika month". These match on the tithi running at sunrise.
 *   - **Tiebreaker rules** — the major festivals, where the *day* is
 *     decided by a muhurta window (Pradosha, Nishita, Aparahna, Madhyahna,
 *     Chandrodaya) rather than by the sunrise tithi. These need the
 *     neighbouring days too, because the window can fall on the day before
 *     or after the sunrise tithi.
 *
 * A note on month names: the rules are written in **Amanta** names, because
 * that is the convention in which the rules are traditionally stated. The
 * display name of a day may differ under Purnimanta (the Krishna paksha
 * carries the *next* month's name), so month matching always uses the
 * Amanta name.
 */

import { computePanchangaCached } from '../compute'
import type { Panchanga, PanchangaInput, Paksha } from '../types'
import { FESTIVAL_RULES, SANKRANTI_IDS, type FestivalRule, type WindowKind } from './rules'
import { siderealSunLongitude, elongation } from '../../astro/ephemeris'
import { findForwardCrossing } from '../angular'
import { toZone, normalizeDate } from '../../location/timezone'

export interface FestivalOccurrence {
  id: string
  name: string
  deva: string
  note?: string
  kind: 'major' | 'observance' | 'regional'
  region?: string
}

/** The tithi index (1-30) running at a Julian Day. */
function tithiIndexAtJD(jd: number): number {
  return Math.floor(elongation(jd) / 12) + 1
}

// ---------------------------------------------------------------------------
// Muhurta windows
// ---------------------------------------------------------------------------

/**
 * The bounds of a muhurta window for a given day.
 *
 * - **pradosha** — the evening prahar: sunset to roughly 1/8 of the night.
 * - **nishita** — the 8th of the 15 night muhurtas.
 * - **aparahna** — the afternoon: from the midpoint of the day to sunset.
 * - **madhyahna** — around solar noon.
 * - **chandrodaya** — around moonrise.
 */
export function windowBounds(
  p: Panchanga,
  kind: WindowKind,
): { start: number; end: number } | null {
  const minutes = 1 / 1440
  const dayLength = p.sunsetJD - p.sunriseJD
  const nightLength = p.sunriseJD + 1 - p.sunsetJD

  switch (kind) {
    case 'sunrise':
      return { start: p.sunriseJD, end: p.sunriseJD + 1 }

    case 'pradosha': {
      const prahar = nightLength / 8
      return { start: p.sunsetJD, end: p.sunsetJD + prahar }
    }

    case 'nishita': {
      const muhurta = nightLength / 15
      return { start: p.sunsetJD + 7 * muhurta, end: p.sunsetJD + 8 * muhurta }
    }

    case 'aparahna': {
      const midday = p.sunriseJD + dayLength / 2
      return { start: midday, end: p.sunsetJD }
    }

    case 'madhyahna': {
      return { start: p.noonJD - 12 * minutes, end: p.noonJD + 12 * minutes }
    }

    case 'chandrodaya': {
      if (p.moonriseJD === null) return null
      return { start: p.moonriseJD, end: p.moonriseJD + 2 * hours }
    }

    default:
      return null
  }
}

const hours = 1 / 24

/**
 * Does the tithi of a given index pervade the window?
 *
 * "Pervading" (vyapini) means the tithi is running at some point during
 * the window — not merely at its centre. This is the classical rule from
 * Dharmasindhu and Nirnaya Sindhu.
 *
 * We check the window's start, end and midpoint. A tithi that begins and
 * ends entirely inside the window would be caught by the midpoint; one that
 * straddles either edge by the endpoints.
 */
function pervadesWindow(p: Panchanga, kind: WindowKind, tithiIndex: number): boolean {
  const bounds = windowBounds(p, kind)
  if (!bounds) return false

  if (tithiIndexAtJD(bounds.start) === tithiIndex) return true
  if (tithiIndexAtJD(bounds.end) === tithiIndex) return true
  if (tithiIndexAtJD((bounds.start + bounds.end) / 2) === tithiIndex) return true

  // The window is ~1–2 hours, but a tithi boundary could fall just inside
  // or just outside the three sample points. Sample more densely.
  const steps = 12
  for (let i = 1; i < steps; i++) {
    const jd = bounds.start + ((bounds.end - bounds.start) * i) / steps
    if (tithiIndexAtJD(jd) === tithiIndex) return true
  }
  return false
}

// ---------------------------------------------------------------------------
// Matching
// ---------------------------------------------------------------------------

/** The 1-30 tithi index a rule's (paksha, tithi) pair refers to. */
function ruleTithiIndex(rule: FestivalRule): number | null {
  if (rule.tithi === undefined) return null
  return rule.paksha === 'krishna' ? rule.tithi + 15 : rule.tithi
}

/**
 * Does the rule's tithi pervade the given window on this day?
 */
function matchesWindow(p: Panchanga, rule: FestivalRule): boolean {
  if (!rule.window) return false
  const idx = ruleTithiIndex(rule)
  if (idx === null) return false
  return pervadesWindow(p, rule.window, idx)
}

/**
 * Does the day fall in the lunar month the rule names?
 *
 * Festival rules are traditionally stated in **Purnimanta** month names:
 * Kartika's Krishna paksha includes Diwali, whereas in the Amanta system
 * Diwali's day is the first day of the next month (margashirsha's Amavasya).
 * We match against the Purnimanta name so the rules can be written the way
 * the texts state them.
 */
function matchesMasa(p: Panchanga, rule: FestivalRule): boolean {
  if (!rule.masa) return true
  if (p.masa.purnimantaName !== rule.masa) return false
  if (rule.excludeAdhika && p.masa.isAdhika) return false
  return true
}

/**
 * Does the panchang's tithi (at sunrise) match the rule's tithi/paksha/masa?
 */
function matchesSunriseRule(p: Panchanga, rule: FestivalRule): boolean {
  if (rule.tithi === undefined) return false
  if (rule.paksha && p.tithi.paksha !== rule.paksha) return false
  if (p.tithi.indexInPaksha !== rule.tithi) return false
  if (!matchesMasa(p, rule)) return false
  return true
}

/**
 * The set of candidate days for a window rule.
 *
 * A window rule can fire on the day whose window holds the tithi, and that
 * day is not necessarily the day whose sunrise tithi matches — the window
 * may fall late in the evening (after the day's sunrise tithi has already
 * changed) or in the small hours of the following morning.
 *
 * We therefore consider three candidate days: the day itself, the previous
 * day (for a window that runs past midnight) and the next day (for a window
 * that runs into the early morning).
 */
function windowCandidates(
  p: Panchanga,
  prev: Panchanga,
  next: Panchanga,
  rule: FestivalRule,
): { prev: boolean; self: boolean; next: boolean } {
  return {
    prev: matchesWindow(prev, rule),
    self: matchesWindow(p, rule),
    next: matchesWindow(next, rule),
  }
}

/**
 * Decide whether a rule fires on the day described by the three panchangs.
 */
function ruleFires(
  p: Panchanga,
  prev: Panchanga,
  next: Panchanga,
  rule: FestivalRule,
): boolean {
  // --- Monthly observances ------------------------------------------------
  if (rule.monthly) {
    if (rule.window) {
      const c = windowCandidates(p, prev, next, rule)
      if (rule.pick === 'later') {
        // Prefer the later of two qualifying days.
        if (c.next) return true
        if (c.self) return true
        return false
      }
      // 'earlier': prefer the earlier.
      if (c.prev) return false // it fired on the previous day
      if (c.self) return true
      if (c.next) return true
      return false
    }
    // Simple sunrise predicate (e.g. Ekadashi).
    if (rule.tithi === undefined) return false
    if (p.tithi.indexInPaksha !== rule.tithi) return false
    if (rule.paksha && p.tithi.paksha !== rule.paksha) return false
    return true
  }

  // --- Rules with a masa constraint ---------------------------------------
  // These are the major festivals. The month constraint tells us *which*
  // lunar month we're in; the window tells us *which day*.
  if (rule.masa) {
    // Does the target tithi belong to this lunar month at all? Check the
    // current day and its neighbours, since the month boundary can fall
    // mid-window.
    const c = windowCandidates(p, prev, next, rule)

    // The masa check applies to the day the tithi is *observed* in.
    const selfInMasa = matchesMasa(p, rule)
    const prevInMasa = matchesMasa(prev, rule)
    const nextInMasa = matchesMasa(next, rule)

    if (rule.pick === 'earlier') {
      // The earlier qualifying day wins. If the previous day qualifies,
      // the festival belongs to the previous day — so not today.
      if (c.prev && prevInMasa) return false
      if (c.self && selfInMasa) return true
      if (c.next && nextInMasa) return true
    } else {
      // 'later': the later qualifying day wins.
      if (c.next && nextInMasa) return true
      if (c.self && selfInMasa) return true
      if (c.prev && prevInMasa) return false
    }

    // Sunrise fallback: never let a festival vanish because of a short
    // tithi. If the tithi is at sunrise today, the observance is today.
    if (
      rule.tithi !== undefined &&
      rule.paksha &&
      p.tithi.paksha === rule.paksha &&
      p.tithi.indexInPaksha === rule.tithi &&
      selfInMasa
    ) {
      return true
    }
    return false
  }

  // --- Regional rules with a window but no masa ---------------------------
  if (rule.window) {
    const c = windowCandidates(p, prev, next, rule)
    if (rule.pick === 'earlier') {
      if (c.prev) return false
      if (c.self) return true
      if (c.next) return true
    } else {
      if (c.next) return true
      if (c.self) return true
      if (c.prev) return false
    }
    return false
  }

  // --- Plain sunrise predicates -------------------------------------------
  return matchesSunriseRule(p, rule)
}

// ---------------------------------------------------------------------------
// Solar festivals (sankranti)
// ---------------------------------------------------------------------------

/**
 * The Julian Day at which the Sun enters a given sidereal rashi.
 *
 * The returned instant is a hair *past* the exact boundary, so that the Sun
 * is unambiguously in the new sign at the returned instant. (At the exact
 * boundary the sign is a matter of a rounding error, and a downstream
 * `floor(longitude / 30)` could land on either side.)
 */
export function sankrantiJD(
  targetRashi: number,
  searchFromJD: number,
  system: 'lahiri' | 'raman' | 'krishnamurti' | 'fagan-bradley' | 'tropical',
): number | null {
  const lonFn = (jd: number) => siderealSunLongitude(jd, system)
  const res = findForwardCrossing(lonFn, searchFromJD, targetRashi * 30, 40)
  if (!res.found) return null
  // The Sun moves ~1°/day, so one second is ~1.2×10⁻⁵° — comfortably
  // past the boundary without shifting the observable date.
  return res.jd + 1 / 86400
}

/**
 * The civil date on which a given rashi's sankranti is observed.
 *
 * The Sun's ingress is the moment it crosses into the new rashi. The
 * observance is the transit's civil day — unless the transit happens after
 * sunset, in which case it is observed the next day.
 */
function sankrantiObservationDate(
  p: Panchanga,
  rashi: number,
  zone: string,
): { year: number; month: number; day: number } {
  const transit = sankrantiJD(rashi, p.midnightJD - 2, 'lahiri')
  if (transit === null) return { year: 0, month: 0, day: 0 }

  const transitDate = toZone(transit, zone)
  if (transit > p.sunsetJD) {
    const next = toZone(transit + hours, zone)
    return { year: next.year, month: next.month, day: next.day }
  }
  return { year: transitDate.year, month: transitDate.month, day: transitDate.day }
}

/**
 * Does a sankranti-anchored rule fire on this day?
 */
function sankrantiRuleFires(
  p: Panchanga,
  rule: FestivalRule,
  zone: string,
): boolean {
  const today = { year: 0, month: 0, day: 0 }
  void today

  if (rule.sankrantiRashi !== undefined) {
    const obs = sankrantiObservationDate(p, rule.sankrantiRashi, zone)
    const dt = toZone(p.midnightJD, zone)
    return obs.year === dt.year && obs.month === dt.month && obs.day === dt.day
  }

  if (rule.sankrantiEveRashi !== undefined) {
    // The eve: the day before the sankranti's observance day.
    const obs = sankrantiObservationDate(p, rule.sankrantiEveRashi, zone)
    const eve = normalizeDate(obs.year, obs.month, obs.day - 1)
    const dt = toZone(p.midnightJD, zone)
    return eve.year === dt.year && eve.month === dt.month && eve.day === dt.day
  }

  return false
}

// ---------------------------------------------------------------------------
// The public API
// ---------------------------------------------------------------------------

/**
 * All festivals that fall on the given date and place.
 */
export function festivalsFor(
  input: PanchangaInput,
  panchanga?: Panchanga,
): FestivalOccurrence[] {
  const p = panchanga ?? computePanchangaCached(input)
  const zone = p.zone

  const dayBefore = normalizeDate(input.year, input.month, input.day - 1)
  const dayAfter = normalizeDate(input.year, input.month, input.day + 1)

  const shared = {
    latitude: input.latitude,
    longitude: input.longitude,
    zone,
    elevation: input.elevation ?? 0,
    ayanamsa: input.ayanamsa ?? ('lahiri' as const),
  }

  const prev = computePanchangaCached({ ...shared, ...dayBefore })
  const next = computePanchangaCached({ ...shared, ...dayAfter })

  const out: FestivalOccurrence[] = []

  for (const rule of FESTIVAL_RULES) {
    const fired =
      rule.sankrantiRashi !== undefined || rule.sankrantiEveRashi !== undefined
        ? sankrantiRuleFires(p, rule, zone)
        : ruleFires(p, prev, next, rule)

    if (fired) {
      out.push({
        id: rule.id,
        name: rule.name,
        deva: rule.deva,
        note: rule.note,
        kind: rule.monthly ? 'observance' : rule.region ? 'regional' : 'major',
        region: rule.region,
      })
    }
  }

  return out
}

/**
 * Find the festivals for a whole month, for the month view.
 */
export function festivalsForMonth(
  year: number,
  month: number,
  location: { latitude: number; longitude: number; zone?: string; elevation?: number },
): Map<number, FestivalOccurrence[]> {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const out = new Map<number, FestivalOccurrence[]>()

  for (let d = 1; d <= daysInMonth; d++) {
    const festivals = festivalsFor({
      year,
      month,
      day: d,
      latitude: location.latitude,
      longitude: location.longitude,
      zone: location.zone,
      elevation: location.elevation ?? 0,
    })
    if (festivals.length > 0) out.set(d, festivals)
  }
  return out
}

export { FESTIVAL_RULES, SANKRANTI_IDS }
export type { FestivalRule, Paksha }
