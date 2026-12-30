/**
 * Shared types for the panchang domain model.
 */

import type { AyanamsaSystem } from '../astro/ayanamsa'

export type Paksha = 'shukla' | 'krishna'

export interface LimbSpan {
  /** Julian Day (UT) when this limb began. */
  startJD: number
  /** Julian Day (UT) when this limb ends. */
  endJD: number
}

export interface TithiInfo extends LimbSpan {
  /** 1-30 across the whole synodic month. */
  index: number
  /** 1-15 within the paksha. */
  indexInPaksha: number
  paksha: Paksha
  name: string
  deva: string
  meaning: string
  /** How far through the tithi we are at the anchor, 0-1. */
  fraction: number
}

export interface NakshatraInfo extends LimbSpan {
  /** 1-27. */
  index: number
  /** 1-4. */
  pada: number
  name: string
  deva: string
  deity: string
  lord: string
  dashaLord: string
  nature: 'Deva' | 'Manushya' | 'Rakshasa'
  padaDeity: string
  /** How far through the nakshatra we are at the anchor, 0-1. */
  fraction: number
}

export interface YogaInfo extends LimbSpan {
  /** 1-27. */
  index: number
  name: string
  deva: string
  meaning: string
  fraction: number
}

export interface KaranaInfo extends LimbSpan {
  /** Position within the 60-karana synodic month (0-based). */
  position: number
  name: string
  deva: string
  meaning: string
  /** True for Vishti / Bhadra, the inauspicious karana. */
  isVishti: boolean
}

export interface MasaInfo {
  /** Display name, honouring the Amanta/Purnimanta convention. */
  name: string
  deva: string
  /** The Amanta name of this month (the month the current new moon began). */
  amantaName: string
  /**
   * The Purnimanta name of this day. In the Purnimanta system the month
   * boundary falls at the full moon, so the Krishna paksha carries the
   * *next* month's name.
   */
  purnimantaName: string
  /** True if this is an Adhika (leap) month. */
  isAdhika: boolean
  /** True if this is a Kshaya (dropped) month — extremely rare. */
  isKshaya: boolean
  /** Julian Day of the new moon that began the month. */
  startJD: number
  /** Julian Day of the new moon that ends the month. */
  endJD: number
}

export interface SamvatInfo {
  vikrama: number
  shaka: number
  kaliyuga: number
  /** The 60-year Jovian cycle name, e.g. "Shubhanu". */
  sara: string
}

export interface MoonPhaseInfo {
  /** 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter. */
  phase: number
  /** Fraction of the disc illuminated, 0-1. */
  illumination: number
  /** Age of the Moon in days since new moon. */
  ageDays: number
  name: string
  emoji: string
}

export interface TimeWindow {
  /** Stable identifier, e.g. "rahu-kaal". */
  id: string
  name: string
  deva: string
  startJD: number
  endJD: number
  /** 'auspicious' | 'inauspicious' | 'neutral' */
  quality: 'auspicious' | 'inauspicious' | 'neutral'
  /** Short guidance for the user. */
  note: string
}

export interface RahuKaalPart extends TimeWindow {
  /** 1-8, the segment number of the day. */
  segment: number
}

export interface PanchangaInput {
  /** Civil date at the location. */
  year: number
  month: number
  day: number
  latitude: number
  longitude: number
  /** IANA timezone; resolved from coordinates if omitted. */
  zone?: string
  /** Optional elevation in metres, affects horizon dip slightly. */
  elevation?: number
  ayanamsa?: AyanamsaSystem
  /** Use the Purnimanta lunar-month convention for display. */
  purnimanta?: boolean
}

export interface Panchanga {
  input: Required<Omit<PanchangaInput, 'zone'>> & { zone: string }
  zone: string
  /** Julian Day of local midnight — the anchor for the civil day. */
  midnightJD: number
  /** Julian Day of sunrise; the anchor for the panchanga proper. */
  sunriseJD: number
  /** Julian Day of sunset. */
  sunsetJD: number
  /** Julian Day of solar noon. */
  noonJD: number
  moonriseJD: number | null
  moonsetJD: number | null

  tithi: TithiInfo
  /** All tithis touching this civil day, in order. */
  tithis: TithiInfo[]
  nakshatra: NakshatraInfo
  yoga: YogaInfo
  /** The karana running at sunrise. */
  karana: KaranaInfo
  /** All karanas touching this civil day, in order. */
  karanas: KaranaInfo[]
  /** Weekday index, 0 = Sunday. */
  vara: number
  varaName: string
  masa: MasaInfo
  samvat: SamvatInfo
  moonPhase: MoonPhaseInfo
  /** Sidereal sign of the Moon (rashi). */
  moonRashi: number
  /** Sidereal sign of the Sun (rashi). */
  sunRashi: number
  /** Ayana: Uttarayana or Dakshinayana. */
  ayana: 'Uttarayana' | 'Dakshinayana'
  /** The Ritu (season) the Sun is currently in. */
  ritu: string
  rituDeva: string
  /** Rahu and Ketu positions (sidereal). */
  rahu: { rashi: number; degreeInRashi: number; longitude: number }
  /** All muhurta windows for the day. */
  muhurta: TimeWindow[]
  rahuKaal: RahuKaalPart[]
  /** True when the tithi at sunrise is repeated from the previous day. */
  isVriddhi: boolean
  /** True when a tithi is skipped on this day. */
  isKshaya: boolean
}
