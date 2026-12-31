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
 * A note on month names: the rules are written in **Purnimanta** names, as
 * the North Indian texts state them (Diwali is Kartika Amavasya, Maha
 * Shivaratri is Phalguna Krishna Chaturdashi). In the Amanta convention the
 * Krishna paksha carries the *previous* month's name, so month matching
 * always uses the Purnimanta name regardless of the display setting.
 */

import { computePanchangaCached } from '../compute'
import type { Panchanga, PanchangaInput, Paksha } from '../types'
import { FESTIVAL_RULES, SANKRANTI_IDS, type FestivalRule, type WindowKind } from './rules'
import { siderealSunLongitude, elongation } from '../../astro/ephemeris'
import { findForwardCrossing } from '../angular'
import { toZone, normalizeDate } from '../../location/timezone'
import type { AyanamsaSystem } from '../../astro/ayanamsa'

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
      // A moonrise past the civil day belongs to the next day's window.
      if (p.moonriseJD === null || p.moonriseJD >= p.midnightJD + 1) return null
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
 * The day's tithis (sunrise to next sunrise) are already known exactly, so
 * when the window lies inside that span this is an interval-overlap test.
 * Otherwise (e.g. a late moonrise window at high latitude) we sample.
 */
function pervadesWindow(p: Panchanga, kind: WindowKind, tithiIndex: number): boolean {
  const bounds = windowBounds(p, kind)
  if (!bounds) return false

  const first = p.tithis[0]
  const last = p.tithis[p.tithis.length - 1]
  if (first && last && bounds.start >= first.startJD && bounds.end <= last.endJD) {
    return p.tithis.some((t) => t.index === tithiIndex && t.startJD <= bounds.end && t.endJD >= bounds.start)
  }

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
 * The tiebreaker for window rules. The tithi pervades the window on at
 * most two consecutive days; the festival falls on exactly one of them.
 *
 * - 'earlier' — today, if today qualifies and yesterday did not.
 * - 'later'   — today, if today qualifies and tomorrow does not.
 *
 * Returns null when today does not qualify, so callers can fall back.
 */
function pickDay(
  c: { prev: boolean; self: boolean; next: boolean },
  pick: FestivalRule['pick'],
): boolean | null {
  if (!c.self) return null
  return pick === 'later' ? !c.next : !c.prev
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
  if (rule.avoidBhadra === 'rakhi') return rakhiFires(p, prev, next, rule)

  // --- Monthly observances ------------------------------------------------
  if (rule.monthly) {
    if (rule.window) {
      return pickDay(windowCandidates(p, prev, next, rule), rule.pick) ?? false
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
    // The masa check applies to the day the tithi is *observed* in.
    const raw = windowCandidates(p, prev, next, rule)
    const c = {
      prev: raw.prev && matchesMasa(prev, rule),
      self: raw.self && matchesMasa(p, rule),
      next: raw.next && matchesMasa(next, rule),
    }

    const picked = pickDay(c, rule.pick)
    if (picked !== null) return picked
    if (c.prev || c.next) return false

    // Sunrise fallback: never let a festival vanish because of a short
    // tithi. With no window qualifying nearby, the first day whose sunrise
    // tithi matches carries the observance.
    return matchesSunriseRule(p, rule) && !matchesSunriseRule(prev, rule)
  }

  // --- Regional rules with a window but no masa ---------------------------
  if (rule.window) {
    return pickDay(windowCandidates(p, prev, next, rule), rule.pick) ?? false
  }

  // --- Plain sunrise predicates -------------------------------------------
  return matchesSunriseRule(p, rule)
}

// ---------------------------------------------------------------------------
// Bhadra-aware festivals (Raksha Bandhan)
// ---------------------------------------------------------------------------

/** A Bhadra-free stretch of a tithi, in which the rite may be performed. */
export interface BhadraFreeWindow {
  startJD: number
  endJD: number
}

/**
 * The Bhadra-free time during which Shravana Purnima prevails.
 *
 * Raksha Bandhan is tied on Purnima, but never during Bhadra (Vishti
 * karana). The Purnima and the Bhadra overlap partially, so the usable time
 * is Purnima minus Bhadra. This returns the Bhadra-free part of the Purnima
 * that touches the given civil day's sunrise-to-next-sunrise span, or null
 * when there is none.
 */
export function bhadraFreeWindow(p: Panchanga, tithiIndex: number): BhadraFreeWindow | null {
  const tithi = p.tithis.find((t) => t.index === tithiIndex)
  if (!tithi) return null

  // Bhadra spans (Vishti) among the day's karanas, clipped to the tithi.
  const bhadra = p.karanas
    .filter((k) => k.isVishti)
    .map((k) => ({ start: Math.max(k.startJD, tithi.startJD), end: Math.min(k.endJD, tithi.endJD) }))
    .filter((b) => b.end > b.start)
    .sort((a, b) => a.start - b.start)

  // Candidate free stretches: the gaps between Bhadra spans inside the tithi.
  const free: BhadraFreeWindow[] = []
  let cursor = tithi.startJD
  for (const b of bhadra) {
    if (b.start > cursor) free.push({ startJD: cursor, endJD: b.start })
    cursor = Math.max(cursor, b.end)
  }
  if (cursor < tithi.endJD) free.push({ startJD: cursor, endJD: tithi.endJD })

  // Only stretches long enough to perform the rite (at least 20 minutes).
  const usable = free.filter((w) => w.endJD - w.startJD >= 20 / 1440)
  if (usable.length === 0) return null

  // Prefer the stretch that overlaps daylight of this civil day.
  const day = usable.find((w) => w.startJD < p.sunsetJD && w.endJD > p.sunriseJD)
  return day ?? usable[0]
}

/** The local clock time of a Julian Day, e.g. "21:32". */
function clockOf(jd: number, zone: string): string {
  return toZone(jd, zone).toFormat('HH:mm')
}

/** Human note naming the Bhadra-free window of a Raksha Bandhan day. */
function rakhiNote(p: Panchanga): string | undefined {
  const w = bhadraFreeWindow(p, 15)
  if (!w) return undefined
  const sameDay = toZone(w.endJD, p.zone).day === toZone(p.sunriseJD, p.zone).day
  const suffix = sameDay ? '' : ' (next morning)'
  const from = clockOf(Math.max(w.startJD, p.sunriseJD), p.zone)
  return `Bhadra-free window: ${from} – ${clockOf(w.endJD, p.zone)}${suffix}`
}

/**
 * Does Raksha Bandhan fall on this day?
 *
 * Rules, in order of preference (Dharmasindhu, Nirnaya Sindhu):
 *   1. The day whose Aparahna holds Purnima free of Bhadra.
 *   2. Otherwise, the day on which Purnima runs and a Bhadra-free stretch
 *      exists — the rite is performed in that stretch, which may be in the
 *      evening or the early next morning.
 *
 * Returns true for exactly one day of the Purnima.
 */
function rakhiFires(p: Panchanga, prev: Panchanga, next: Panchanga, rule: FestivalRule): boolean {
  const purnima = 15
  const onDay = (d: Panchanga) => matchesMasa(d, rule) && d.tithis.some((t) => t.index === purnima)
  if (!onDay(p)) return false

  const bhadraFreeAparahna = (d: Panchanga): boolean => {
    const w = bhadraFreeWindow(d, purnima)
    if (!w || !matchesMasa(d, rule)) return false
    const mid = d.sunriseJD + (d.sunsetJD - d.sunriseJD) / 2
    return w.startJD < d.sunsetJD && w.endJD > mid
  }

  // Rule 1: a day whose afternoon is Bhadra-free under Purnima.
  const hasAparahna = bhadraFreeAparahna(p)
  if (hasAparahna) return !bhadraFreeAparahna(prev) || !prev.tithis.some((t) => t.index === purnima)

  // Rule 2: no afternoon qualifies on this day. Fire here only if no
  // neighbouring day qualifies under rule 1 and this is the first Purnima
  // day that has any Bhadra-free stretch.
  if (bhadraFreeAparahna(prev) || bhadraFreeAparahna(next)) return false
  const free = bhadraFreeWindow(p, purnima)
  if (!free) return false
  const prevFree = onDay(prev) ? bhadraFreeWindow(prev, purnima) : null
  return prevFree === null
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
  system: AyanamsaSystem,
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
): { year: number; month: number; day: number } | null {
  const transit = sankrantiJD(rashi, p.midnightJD - 2, p.input.ayanamsa ?? 'lahiri')
  if (transit === null) return null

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
  // [rashi, offset in days from the observance day]: 0 = the day itself,
  // −1 = its eve, +1 = the day after.
  const target: [number, number] | null =
    rule.sankrantiRashi !== undefined ? [rule.sankrantiRashi, 0]
    : rule.sankrantiEveRashi !== undefined ? [rule.sankrantiEveRashi, -1]
    : rule.sankrantiDayAfterRashi !== undefined ? [rule.sankrantiDayAfterRashi, 1]
    : null
  if (!target) return false

  const obs = sankrantiObservationDate(p, target[0], zone)
  if (!obs) return false
  const d = normalizeDate(obs.year, obs.month, obs.day + target[1])
  const dt = toZone(p.midnightJD, zone)
  return d.year === dt.year && d.month === dt.month && d.day === dt.day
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
      rule.sankrantiRashi !== undefined ||
      rule.sankrantiEveRashi !== undefined ||
      rule.sankrantiDayAfterRashi !== undefined
        ? sankrantiRuleFires(p, rule, zone)
        : ruleFires(p, prev, next, rule)

    if (fired) {
      out.push({
        id: rule.id,
        name: rule.name,
        deva: rule.deva,
        note: rule.avoidBhadra === 'rakhi' ? rakhiNote(p) ?? rule.note : rule.note,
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
  location: { latitude: number; longitude: number; zone?: string; elevation?: number; ayanamsa?: AyanamsaSystem },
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
      ayanamsa: location.ayanamsa,
    })
    if (festivals.length > 0) out.set(d, festivals)
  }
  return out
}

export { FESTIVAL_RULES, SANKRANTI_IDS }
export type { FestivalRule, Paksha }
