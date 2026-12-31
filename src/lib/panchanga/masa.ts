/**
 * Masa — the lunar month, with Adhik Maas (leap) and Kshaya Maas (dropped).
 *
 * A lunar month runs new-moon to new-moon (Amanta) or full-moon to
 * full-moon (Purnimanta). The astronomy is identical; only the display label
 * shifts.
 *
 * **Naming rule** (common published-almanac convention): the month starting at new moon
 * N is named after the sidereal sign the Sun is in at that instant.
 *
 * **Adhik Maas**: a lunar month in which the Sun does *not* enter a new
 * sidereal sign. Two consecutive lunar months then carry the same name; the
 * first is the "Adhik" (extra) one and the second is the "Nija" (regular)
 * one. E.g. in 2023 there were two Shravana months — Adhik Shravana
 * (1–16 Aug) and Nija Shravana (16 Aug – 15 Sep).
 *
 * **Kshaya Maas**: a lunar month in which the Sun enters *two* sidereal
 * signs. Extremely rare — the only one in 1950–2100 is 1983.
 */

import { SearchMoonPhase, type AstroTime } from 'astronomy-engine'
import { siderealSunLongitude, astroTimeToJD } from '../astro/ephemeris'
import { jdToDate, dateToJD } from '../astro/julian'
import { MASA_NAMES } from './names'
import { SYNODIC_MONTH } from './moon-phase'
import type { AyanamsaSystem } from '../astro/ayanamsa'
import type { MasaInfo, Paksha } from './types'

/**
 * The Amanta month index (1-12) for each sidereal sign the Sun can be in
 * at a new moon.
 *
 * The Sun enters Mesha (Aries) around 14 April, which begins Vaishakha —
 * hence the shift of one from the sign number.
 */
export const MASA_INDEX_BY_SUN_SIGN = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1]

/** The Sun's sidereal sign (0-11) at a Julian Day. */
export function sunRashiAt(jd: number, system: AyanamsaSystem = 'lahiri'): number {
  return Math.floor(siderealSunLongitude(jd, system) / 30)
}

// ---------------------------------------------------------------------------
// New-moon search, with caching
//
// SearchMoonPhase is the most expensive call on the critical path (each
// panchang computation needs two: one back, one forward). We cache the new
// moons in 30-day buckets, which turns most lookups into an array scan.
// ---------------------------------------------------------------------------

const NEW_MOON_CACHE = new Map<number, number[]>()
const NEW_MOON_CACHE_MAX = 4096
const BUCKET_DAYS = 30

function newMoonsAround(jd: number): number[] {
  const bucket = Math.floor(jd / BUCKET_DAYS)
  const cached = NEW_MOON_CACHE.get(bucket)
  if (cached) return cached

  // Search a window spanning the bucket plus 40 days either side, so we
  // always capture at least one new moon before and after any JD inside it
  // (the synodic month is 29.53 days).
  const winStart = bucket * BUCKET_DAYS - 40
  const winEnd = (bucket + 1) * BUCKET_DAYS + 40
  const jds: number[] = []

  let cursor = jdToDate(winStart)
  for (let safety = 0; safety < 6; safety++) {
    const limit = winEnd - dateToJD(cursor)
    if (limit <= 0) break
    const r: AstroTime | null = SearchMoonPhase(0, cursor, limit)
    if (!r) break
    const rjd = astroTimeToJD(r)
    if (rjd > winEnd) break
    jds.push(rjd)
    // Advance past this moon so we find the next one.
    cursor = jdToDate(rjd + 1)
  }

  if (NEW_MOON_CACHE.size >= NEW_MOON_CACHE_MAX) NEW_MOON_CACHE.clear()
  NEW_MOON_CACHE.set(bucket, jds)
  return jds
}

/** The Julian Day of the new moon at or just before `jd`. */
export function previousNewMoon(jd: number): number {
  const candidates = newMoonsAround(jd)
  let lastBefore = -Infinity
  for (const c of candidates) {
    if (c <= jd && c > lastBefore) lastBefore = c
  }
  if (lastBefore === -Infinity) {
    // Cache miss at the edge — fall back to a direct search.
    const r = SearchMoonPhase(0, jdToDate(jd - 40), 40)
    if (r) return astroTimeToJD(r)
    return jd - SYNODIC_MONTH
  }
  return lastBefore
}

/** The Julian Day of the new moon strictly after `jd`. */
export function nextNewMoon(jd: number): number {
  const candidates = newMoonsAround(jd)
  for (const c of candidates) {
    if (c > jd) return c
  }
  const r = SearchMoonPhase(0, jdToDate(jd + 0.01), 35)
  return r ? astroTimeToJD(r) : jd + SYNODIC_MONTH
}

/** Clear the new-moon cache (used by tests). */
export function clearNewMoonCache(): void {
  NEW_MOON_CACHE.clear()
}

// ---------------------------------------------------------------------------
// Masa computation
// ---------------------------------------------------------------------------

export interface MasaContext {
  /** JD of the Amanta lunar month's starting new moon. */
  startNewMoonJD: number
  /** JD of the Amanta lunar month's ending new moon. */
  endNewMoonJD: number
  /** The Sun's sidereal sign at the start new moon. */
  signAtStart: number
  /** The Sun's sidereal sign at the end new moon. */
  signAtEnd: number
  /** How many sidereal signs the Sun crossed during the month (0, 1 or 2). */
  signsCrossed: number
}

export function masaContext(jd: number, system: AyanamsaSystem = 'lahiri'): MasaContext {
  const startNewMoonJD = previousNewMoon(jd)
  const endNewMoonJD = nextNewMoon(jd)
  const signAtStart = sunRashiAt(startNewMoonJD, system)
  const signAtEnd = sunRashiAt(endNewMoonJD, system)
  return {
    startNewMoonJD,
    endNewMoonJD,
    signAtStart,
    signAtEnd,
    signsCrossed: (signAtEnd - signAtStart + 12) % 12,
  }
}

/**
 * The lunar month containing `jd`, with its display name.
 *
 * @param jd        Any instant inside the month.
 * @param system    Ayanamsa convention.
 * @param paksha    The paksha of the day being labelled.
 * @param purnimanta Whether to use the Purnimanta convention.
 */
export function masaAt(
  jd: number,
  system: AyanamsaSystem = 'lahiri',
  paksha: Paksha = 'shukla',
  purnimanta = false,
): MasaInfo {
  const ctx = masaContext(jd, system)
  const isAdhika = ctx.signsCrossed === 0
  const isKshaya = ctx.signsCrossed === 2

  // Name the Amanta month from the Sun's sign at the *start* new moon.
  const amantaIndex = MASA_INDEX_BY_SUN_SIGN[ctx.signAtStart]
  const amantaName = MASA_NAMES[amantaIndex - 1]

  // The Purnimanta convention shifts the Krishna paksha to the *next*
  // month's name, because the month boundary there falls at the full moon.
  // An Adhik month is the exception — both its pakshas keep the Adhik name,
  // so the sequence reads monotonically (Adhik X → X → next).
  const shiftedIndex = (amantaIndex % 12) + 1
  const purnimantaName = paksha === 'krishna' && !isAdhika ? MASA_NAMES[shiftedIndex - 1] : amantaName

  const displayIndex = purnimanta && paksha === 'krishna' && !isAdhika ? shiftedIndex : amantaIndex
  const displayName = MASA_NAMES[displayIndex - 1]

  return {
    name: displayName,
    deva: '',
    amantaName,
    purnimantaName,
    isAdhika,
    isKshaya,
    startJD: ctx.startNewMoonJD,
    endJD: ctx.endNewMoonJD,
  }
}

// ---------------------------------------------------------------------------
// Samvat
// ---------------------------------------------------------------------------

/**
 * The 60-year Jovian cycle name (Samvat Sara), keyed off the Vikrama year.
 * Vikrama 1984 = Prabhava (index 0).
 */
export const SAMVAT_SARAS = [
  'Prabhava', 'Vibhava', 'Shukla', 'Pramoda', 'Prajotpatti',
  'Angirasa', 'Srimukha', 'Bhava', 'Yuva', 'Dhata',
  'Ishvara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vishu',
  'Chitrabhanu', 'Svabhanu', 'Tara', 'Parthiva', 'Vyaya',
  'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara',
  'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukhi',
  'Hevilambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava',
  'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishvavasu', 'Parabhava',
  'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit',
  'Paridhavi', 'Pramadi', 'Ananda', 'Rakshasa', 'Nala',
  'Pingala', 'Kalayukti', 'Siddharthi', 'Raudra', 'Durmati',
  'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Akshaya',
]

/**
 * Whether the Hindu new year (Chaitra Shukla Pratipada) has already begun
 * in the given Gregorian month.
 *
 * Chaitra begins at the new moon falling between mid-March and mid-April,
 * so January–February are always before it and May–December always after.
 * In March and April the Amanta month decides: Chaitra or Vaishakha means
 * the year has turned; Magha or Phalguna means it has not.
 *
 * @param gregorianMonth 1-12.
 * @param amantaName     The Amanta month name at sunrise.
 */
export function hasNewYearBegun(gregorianMonth: number, amantaName: string): boolean {
  if (gregorianMonth <= 2) return false
  if (gregorianMonth >= 5) return true
  return amantaName === 'Chaitra' || amantaName === 'Vaishakha'
}

/**
 * The samvat years for a Gregorian year.
 *
 * - **Vikrama Samvat** = Gregorian + 56, or + 57 from Chaitra Shukla
 *   Pratipada onward.
 * - **Shaka Samvat** = Gregorian − 79, or − 78 from Chaitra Shukla
 *   Pratipada onward.
 * - **Kaliyuga Era** = Gregorian + 3101, or + 3102 from Chaitra Shukla
 *   Pratipada onward.
 *
 * @param hasCrossedChaitra Whether Chaitra Shukla Pratipada has passed.
 */
export function samvatFor(
  y: number,
  hasCrossedChaitra: boolean,
): { vikrama: number; shaka: number; kaliyuga: number; sara: string } {
  const vikrama = y + (hasCrossedChaitra ? 57 : 56)
  const shaka = y - (hasCrossedChaitra ? 78 : 79)
  const kaliyuga = y + (hasCrossedChaitra ? 3102 : 3101)
  const saraIndex = (((vikrama - 1984) % 60) + 60) % 60
  return { vikrama, shaka, kaliyuga, sara: SAMVAT_SARAS[saraIndex] }
}

// ---------------------------------------------------------------------------
// Ritu and Ayana
// ---------------------------------------------------------------------------

/**
 * The Ritu (season) the Sun is currently in, from the sidereal Sun sign.
 *
 * Vasanta (Mesha–Vrishabha), Grishma (Mithuna–Karka), Varsha (Simha–Kanya),
 * Sharad (Tula–Vrishchika), Hemanta (Dhanu–Makara), Shishira (Kumbha–Meena).
 */
export function rituFor(sunRashi: number): { name: string; deva: string } {
  const names = ['Vasanta', 'Grishma', 'Varsha', 'Sharad', 'Hemanta', 'Shishira']
  const devas = ['वसन्त', 'ग्रीष्म', 'वर्षा', 'शरद', 'हेमन्त', 'शिशिर']
  const idx = Math.floor((((sunRashi % 12) + 12) % 12) / 2)
  return { name: names[idx], deva: devas[idx] }
}

/**
 * The Ayana. Uttarayana begins when the Sun enters sidereal Makara
 * (~14 January) and runs for six months; Dakshinayana runs the other six.
 */
export function ayanaFor(sunRashi: number): 'Uttarayana' | 'Dakshinayana' {
  const r = ((sunRashi % 12) + 12) % 12
  // Signs 9, 10, 11, 0, 1, 2 are Uttarayana; 3–8 are Dakshinayana.
  return r >= 9 || r <= 2 ? 'Uttarayana' : 'Dakshinayana'
}
