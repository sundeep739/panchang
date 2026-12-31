/**
 * Pure civil-date helpers on ISO "YYYY-MM-DD" strings, plus clock
 * formatting. No React and no app state, so the library layer can use them.
 */

import { jdToDate } from './astro/julian'
import { createI18n, type I18n } from '../i18n'

/** Today as an ISO date in the *browser's* local timezone. */
export function todayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** True for a real calendar date written as "YYYY-MM-DD". */
export function isValidISODate(iso: unknown): iso is string {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const { year, month, day } = parseISO(iso)
  const d = new Date(Date.UTC(year, month - 1, day))
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day
}

/** Split an ISO date into its parts. */
export function parseISO(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split('-').map(Number)
  return { year: y, month: m, day: d }
}

/** Format an ISO date as "21 October 2026". */
export function formatISO(iso: string, style: 'long' | 'medium' | 'short' = 'long', i18n: I18n = createI18n('en')): string {
  const { year, month, day } = parseISO(iso)
  const name = i18n.month(month)
  if (style === 'short') return `${i18n.num(day)} ${i18n.hi ? name : name.slice(0, 3)}`
  return `${i18n.num(day)} ${name} ${i18n.num(year)}`
}

function utcWeekday(iso: string): number {
  const { year, month, day } = parseISO(iso)
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

/** The weekday name for an ISO date. */
export function weekdayName(iso: string, i18n: I18n = createI18n('en')): string {
  return i18n.weekday(utcWeekday(iso))
}

/** The short weekday name for an ISO date. */
export function weekdayShort(iso: string, i18n: I18n = createI18n('en')): string {
  return i18n.weekdayShort(utcWeekday(iso))
}

/** Shift an ISO date by a number of days. */
export function shiftDate(iso: string, days: number): string {
  const { year, month, day } = parseISO(iso)
  const d = new Date(Date.UTC(year, month - 1, day))
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Format a span given in days (a JD difference) as "10h 20m". */
export function formatDuration(days: number, i18n: I18n = createI18n('en')): string {
  return i18n.duration(days)
}

const clockFormatters = new Map<string, Intl.DateTimeFormat>()

/** Format a Julian Day as a clock time, honouring the 12/24-hour preference. */
export function formatClock(jd: number, zone: string, hour12: boolean): string {
  const fmtKey = `${zone}|${hour12}`
  let fmt = clockFormatters.get(fmtKey)
  if (!fmt) {
    // Intl handles the zone (and DST); formatters are costly to build, so reuse them.
    fmt = new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: '2-digit', minute: '2-digit', hour12 })
    clockFormatters.set(fmtKey, fmt)
  }
  const parts = fmt.formatToParts(jdToDate(jd))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const hour = get('hour')
  const minute = get('minute')
  const dayPeriod = get('dayPeriod')
  return hour12 ? `${hour}:${minute} ${dayPeriod}`.trim() : `${hour}:${minute}`
}
