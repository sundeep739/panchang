/**
 * Julian Day conversions.
 *
 * We work in "Julian Ephemeris Day" (JED) = JD(UT) + ΔT, which is the
 * timescale the ephemeris (astronomy-engine) expects.
 */

/** Unix epoch (1970-01-01T00:00:00Z) as a Julian Day number. */
export const JD_UNIX_EPOCH = 2440587.5

/** J2000.0 epoch = 2000-01-01T12:00:00 TT, as a Julian Day number. */
export const JD_J2000 = 2451545.0

/** Convert a JS Date (UTC instant) to a Julian Day number in UT. */
export function dateToJD(date: Date): number {
  return date.getTime() / 86400000 + JD_UNIX_EPOCH
}

/** Convert a Julian Day number in UT to a JS Date (UTC instant). */
export function jdToDate(jd: number): Date {
  return new Date((jd - JD_UNIX_EPOCH) * 86400000)
}

/** Julian centuries (of TT) elapsed since J2000.0. */
export function julianCenturies(jed: number): number {
  return (jed - JD_J2000) / 36525
}

/** Add a number of days to a Julian Day number. */
export function addDays(jd: number, days: number): number {
  return jd + days
}
