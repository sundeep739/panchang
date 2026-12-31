/**
 * Timezone handling.
 *
 * We use IANA zone identifiers throughout (e.g. "Asia/Kolkata"), resolved
 * from coordinates with the `tz-lookup` package. All civil-time arithmetic
 * goes through Luxon so DST transitions and historical zone changes (which
 * matter a lot for pre-1947 India, and for European/US dates) are handled
 * correctly.
 */

import { DateTime, IANAZone } from 'luxon'
import tzlookup from 'tz-lookup'
import { dateToJD, jdToDate } from '../astro/julian'

export interface TimezoneInfo {
  /** IANA identifier, e.g. "Asia/Kolkata". */
  zone: string
  /** UTC offset in seconds at the given instant. */
  offsetSeconds: number
  /** Abbreviation, e.g. "IST". */
  abbreviation: string
}

/** Resolve the IANA timezone for a coordinate. */
export function zoneFor(lat: number, lon: number): string {
  try {
    return tzlookup(lat, lon)
  } catch {
    return 'UTC'
  }
}

/** True if `zone` is an IANA zone the runtime knows. */
export function isValidZone(zone: string | null | undefined): zone is string {
  return typeof zone === 'string' && zone.length > 0 && IANAZone.isValidZone(zone)
}

/** `zone` if it is valid, otherwise the zone looked up from the coordinates. */
export function resolveZone(zone: string | null | undefined, lat: number, lon: number): string {
  return isValidZone(zone) ? zone : zoneFor(lat, lon)
}

/** Get timezone details for a coordinate at a given Julian Day. */
export function timezoneAt(lat: number, lon: number, jd: number): TimezoneInfo {
  const zone = zoneFor(lat, lon)
  return timezoneForZone(zone, jd)
}

/** Get timezone details for a named IANA zone at a given Julian Day. */
export function timezoneForZone(zone: string, jd: number): TimezoneInfo {
  const dt = toZone(jd, zone)
  return {
    zone,
    offsetSeconds: dt.offset,
    abbreviation: dt.offsetNameShort ?? zone,
  }
}

/**
 * Julian Day of local midnight (00:00) for the given civil date at a zone.
 *
 * The date is normalised first, so day 0 and day 32 roll over into the
 * adjacent months rather than being rejected — the festival engine needs
 * to look at the day before and after any given date.
 *
 * @param yyyy Year
 * @param mm   Month (1-12)
 * @param dd   Day of month (may be 0 or beyond the month's length)
 * @param zone IANA zone
 */
export function jdLocalMidnight(yyyy: number, mm: number, dd: number, zone: string): number {
  const dt = DateTime.fromObject({ year: yyyy, month: mm, day: 1, hour: 0, minute: 0 }, { zone })
    .plus({ days: dd - 1 })
  return dateToJD(dt.toJSDate())
}

/**
 * Normalise a possibly out-of-range civil date into a real one.
 *
 * Day 0 of a month becomes the last day of the previous month, and day 32
 * becomes the 1st (or 2nd) of the next.
 */
export function normalizeDate(
  year: number,
  month: number,
  day: number,
): { year: number; month: number; day: number } {
  const dt = DateTime.fromObject({ year, month, day: 1 }).plus({ days: day - 1 })
  return { year: dt.year, month: dt.month, day: dt.day }
}

/**
 * Julian Day for a wall-clock time on a date in a zone.
 *
 * Luxon resolves nonexistent local times (spring-forward gap) forward and
 * ambiguous times (fall-back) to the earlier offset.
 */
export function jdLocalTime(
  yyyy: number,
  mm: number,
  dd: number,
  hour: number,
  minute: number,
  second: number,
  zone: string,
): number {
  const dt = DateTime.fromObject(
    { year: yyyy, month: mm, day: dd, hour, minute, second },
    { zone },
  )
  return dateToJD(dt.toJSDate())
}

/** Convert a Julian Day to a DateTime in a zone. */
export function toZone(jd: number, zone: string): DateTime {
  return DateTime.fromJSDate(jdToDate(jd), { zone })
}

/** Format a Julian Day as a local wall-clock time, e.g. "06:12". */
export function formatTime(jd: number, zone: string): string {
  return toZone(jd, zone).toFormat('HH:mm')
}

/** Format a Julian Day as a local date+time, e.g. "06:12:34". */
export function formatTimeSeconds(jd: number, zone: string): string {
  return toZone(jd, zone).toFormat('HH:mm:ss')
}

/** Format a Julian Day as a local date, e.g. "2026-10-21". */
export function formatDate(jd: number, zone: string): string {
  return toZone(jd, zone).toFormat('yyyy-MM-dd')
}

/** Civil date components at a Julian Day in a zone. */
export function civilDate(jd: number, zone: string): { y: number; m: number; d: number } {
  const dt = toZone(jd, zone)
  return { y: dt.year, m: dt.month, d: dt.day }
}
