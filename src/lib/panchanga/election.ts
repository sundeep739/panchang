/**
 * Muhurta election (muhūrta-śodhana).
 *
 * Follows the order of the Muhūrta-cintāmaṇi and B. V. Raman's *Muhurtha*:
 *
 *   1. Panchanga shuddhi — tithi, vara, nakshatra, yoga, karana.
 *   2. Personal bala — tara bala and chandra bala from the native's
 *      janma nakshatra and janma rashi (optional).
 *   3. Lagna shuddhi — the rising sign at the chosen clock time.
 *
 * Every rule is returned as a finding with a weight, so the UI can show
 * exactly *why* a day or an hour was chosen or rejected. A finding with
 * `severity: 'block'` is a hard exclusion in the classical texts (Vishti,
 * Vyatipata, Vaidhriti, Riktā for new starts, …); everything else adjusts
 * the score.
 */

import { norm360 } from '../astro/angle'
import { siderealAscendant, siderealGrahaLongitude } from '../astro/ascendant'
import type { AyanamsaSystem } from '../astro/ayanamsa'
import { nakshatraIndexAt } from './nakshatra'
import { yogaIndexAt } from './yoga'
import { karanaPositionAt } from './karana'
import { tithiIndexAt } from './tithi'
import { isVishti } from './names'
import { rahuAt } from './rahu'
import type { Panchanga } from './types'

// ---------------------------------------------------------------------------
// Classification tables
// ---------------------------------------------------------------------------

export type NakshatraClass = 'dhruva' | 'chara' | 'ugra' | 'mishra' | 'kshipra' | 'mridu' | 'tikshna'

/** Nakshatra groups from the Muhūrta-cintāmaṇi (Nakṣatra-prakaraṇa 2-5). */
export const NAKSHATRA_CLASS: NakshatraClass[] = [
  'kshipra', // 1 Ashwini
  'ugra', // 2 Bharani
  'mishra', // 3 Krittika
  'dhruva', // 4 Rohini
  'mridu', // 5 Mrigashira
  'tikshna', // 6 Ardra
  'chara', // 7 Punarvasu
  'kshipra', // 8 Pushya
  'tikshna', // 9 Ashlesha
  'ugra', // 10 Magha
  'ugra', // 11 Purva Phalguni
  'dhruva', // 12 Uttara Phalguni
  'kshipra', // 13 Hasta
  'mridu', // 14 Chitra
  'chara', // 15 Swati
  'mishra', // 16 Vishakha
  'mridu', // 17 Anuradha
  'tikshna', // 18 Jyeshtha
  'tikshna', // 19 Mula
  'ugra', // 20 Purva Ashadha
  'dhruva', // 21 Uttara Ashadha
  'chara', // 22 Shravana
  'chara', // 23 Dhanishtha
  'tikshna', // 24 Shatabhisha
  'ugra', // 25 Purva Bhadrapada
  'dhruva', // 26 Uttara Bhadrapada
  'mridu', // 27 Revati
]

/** Tithi groups: Nandā 1/6/11, Bhadrā 2/7/12, Jayā 3/8/13, Riktā 4/9/14, Pūrṇā 5/10/15. */
export type TithiClass = 'nanda' | 'bhadra' | 'jaya' | 'rikta' | 'purna'
const TITHI_CLASS: TithiClass[] = ['nanda', 'bhadra', 'jaya', 'rikta', 'purna']
export function tithiClass(indexInPaksha: number): TithiClass {
  return TITHI_CLASS[(indexInPaksha - 1) % 5]
}

/** Yogas classically avoided for ceremonies. */
const VYATIPATA = 17
const VAIDHRITI = 27
/** Yogas that are mildly inauspicious (the "dushta" set used by many almanacs). */
const MINOR_BAD_YOGAS = new Set([1, 6, 9, 10, 13, 15, 18, 19])
/** Yogas barred outright for a wedding: Vishkambha, Atiganda, Shula, Ganda, Vyaghata, Vajra, Vyatipata, Parigha, Vaidhriti. */
const MARRIAGE_BARRED_YOGAS = new Set([1, 6, 9, 10, 13, 15, VYATIPATA, 19, VAIDHRITI])
/** Yogas widely held especially good. */
const GOOD_YOGAS = new Set([2, 3, 4, 5, 7, 8, 11, 12, 14, 16, 20, 21, 22, 23, 24, 25, 26])

/** Weekday names by planet lord, 0 = Sunday. */
const VARA_LORD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as const

// ---------------------------------------------------------------------------
// Activities
// ---------------------------------------------------------------------------

export type ActivityId =
  | 'marriage' | 'business' | 'travel' | 'education' | 'property' | 'vehicles'
  | 'groundbreaking' | 'journey' | 'medical' | 'agri' | 'any'

export interface ActivityRules {
  /** Nakshatra classes that suit the work. */
  nakshatraClasses: NakshatraClass[]
  /** Individually recommended nakshatras (1-27), in addition to the classes. */
  nakshatras?: number[]
  /** Weekdays (0 = Sunday) that suit the work. */
  varas: number[]
  /** Weekdays to avoid (0 = Sunday). */
  avoidVaras?: number[]
  /** Extra tithi indices (in-paksha, 1-15) to avoid beyond Riktā. */
  avoidTithis?: number[]
  /** Lagna rashis (0 = Mesha) that suit; chara for travel, sthira for building, etc. */
  lagnaModality?: Array<'chara' | 'sthira' | 'dvisvabhava'>
  /** Whether Chandra bala matters beyond the lagna rule. */
  needsMoonStrength?: boolean
  /** Whether the person's janma nakshatra/rashi are required for a rigorous election. */
  personal: boolean
  /** A forbidden weekday is a hard exclusion, not just a penalty. */
  strictVara?: boolean
}

export const ACTIVITY_RULES: Record<ActivityId, ActivityRules> = {
  marriage: {
    // Vivāha-prakaraṇa: Rohini, Mrigashira, Magha, Uttara×3, Hasta, Swati, Anuradha, Mula, Revati.
    nakshatraClasses: [],
    nakshatras: [4, 5, 10, 12, 21, 26, 13, 15, 17, 19, 27],
    varas: [1, 3, 4, 5],
    avoidVaras: [0, 2, 6],
    avoidTithis: [8],
    lagnaModality: ['dvisvabhava', 'chara'],
    personal: true,
  },
  business: {
    nakshatraClasses: ['kshipra', 'mridu', 'chara'],
    nakshatras: [4],
    varas: [1, 3, 4, 5],
    avoidVaras: [2, 6],
    lagnaModality: ['sthira', 'dvisvabhava'],
    personal: true,
  },
  travel: {
    nakshatraClasses: ['chara', 'kshipra', 'mridu'],
    varas: [1, 3, 4, 5],
    avoidVaras: [2, 6],
    lagnaModality: ['chara', 'dvisvabhava'],
    personal: true,
  },
  journey: {
    nakshatraClasses: ['chara', 'kshipra', 'mridu'],
    varas: [1, 3, 4, 5],
    avoidVaras: [2, 6],
    lagnaModality: ['chara', 'dvisvabhava'],
    personal: true,
  },
  education: {
    nakshatraClasses: ['kshipra', 'mridu'],
    nakshatras: [8, 13],
    varas: [3, 4, 5],
    avoidVaras: [2, 6],
    lagnaModality: ['dvisvabhava', 'sthira'],
    personal: false,
  },
  property: {
    strictVara: true,
    // Gṛha-praveśa: dhruva nakshatras, Dhanishtha, Shatabhisha, Anuradha, Chitra.
    nakshatraClasses: ['dhruva'],
    nakshatras: [23, 24, 17, 14],
    varas: [1, 3, 4, 5],
    avoidVaras: [0, 2, 6],
    lagnaModality: ['sthira'],
    personal: true,
  },
  vehicles: {
    nakshatraClasses: ['kshipra', 'mridu', 'chara'],
    varas: [1, 3, 4, 5],
    avoidVaras: [2, 6],
    lagnaModality: ['sthira', 'dvisvabhava'],
    personal: true,
  },
  groundbreaking: {
    strictVara: true,
    nakshatraClasses: ['dhruva'],
    nakshatras: [23, 24, 17, 14],
    varas: [1, 3, 4, 5],
    avoidVaras: [0, 2, 6],
    lagnaModality: ['sthira'],
    personal: false,
  },
  medical: {
    nakshatraClasses: ['kshipra', 'mridu', 'chara'],
    varas: [0, 1, 3, 4, 5],
    avoidVaras: [2, 6],
    lagnaModality: ['chara', 'dvisvabhava'],
    personal: true,
  },
  agri: {
    nakshatraClasses: ['dhruva', 'mridu'],
    nakshatras: [5, 7, 22],
    varas: [1, 3, 4, 5],
    avoidVaras: [2, 6],
    lagnaModality: ['sthira', 'dvisvabhava'],
    personal: false,
  },
  any: {
    nakshatraClasses: ['dhruva', 'chara', 'kshipra', 'mridu'],
    varas: [1, 3, 4, 5],
    avoidVaras: [2, 6],
    personal: false,
  },
}

const STHIRA_RASHIS = new Set([1, 4, 7, 10]) // Vrishabha, Simha, Vrischika, Kumbha
const CHARA_RASHIS = new Set([0, 3, 6, 9]) // Mesha, Karka, Tula, Makara

function rashiModality(rashi: number): 'chara' | 'sthira' | 'dvisvabhava' {
  if (STHIRA_RASHIS.has(rashi)) return 'sthira'
  if (CHARA_RASHIS.has(rashi)) return 'chara'
  return 'dvisvabhava'
}

// ---------------------------------------------------------------------------
// Findings
// ---------------------------------------------------------------------------

export type FindingKey =
  | 'tithiGood' | 'tithiRikta' | 'tithiAmavasya' | 'tithiExtra'
  | 'varaGood' | 'varaAvoid' | 'varaNeutral'
  | 'nakshatraGood' | 'nakshatraBad' | 'nakshatraNeutral'
  | 'yogaGood' | 'yogaBad' | 'yogaBlock'
  | 'karanaGood' | 'karanaVishti'
  | 'taraGood' | 'taraBad' | 'chandraGood' | 'chandraBad'
  | 'lagnaGood' | 'lagnaBad8' | 'lagnaBad12' | 'lagnaMoonGood' | 'lagnaMoonBad'
  | 'lagnaModalityGood' | 'lagnaModalityNeutral' | 'lagnaBenefic' | 'lagnaMalefic'
  | 'rahuKaal' | 'yamaganda' | 'gulika' | 'abhijit' | 'pushya'
  | 'kharmas' | 'guruAsta' | 'shukraAsta' | 'kanyaSun' | 'chaturmas' | 'nakshatraNotMarriage'

export interface Finding {
  key: FindingKey
  /** Positive helps, negative hurts. */
  weight: number
  /** A hard exclusion in the classical texts. */
  block?: boolean
  /** Interpolation values for the UI string. */
  vars?: Record<string, string | number>
}

/** Sun in Dhanu or Meena (sidereal 8 / 11): Kharmas, when samskaras are not held. */
const KHARMAS_SUN_RASHIS = new Set([8, 11])
/** Combustion arcs from the Sun, in degrees (Jupiter, Venus). */
const GURU_ASTA_ARC = 11
const SHUKRA_ASTA_ARC = 8

/** Sun in Kanya (sidereal 5): not used for weddings by the Dharmasindhu reckoning. */
const KANYA_SUN_RASHI = 5

/**
 * Chaturmas runs from Devshayani Ekadashi (Shukla 11, Ashadha) to Prabodhini
 * Ekadashi (Shukla 11, Kartika) in the Amanta reckoning. Ashadha is the month
 * after the one named for the Sun entering Mithuna; Kartika follows Ashvina.
 */
function inChaturmas(p: Panchanga): boolean {
  const name = p.masa.amantaName
  const t = p.tithi
  const afterEkadashi = t.paksha === 'krishna' || t.indexInPaksha >= 11
  const beforeEkadashi = t.paksha === 'shukla' && t.indexInPaksha < 11
  if (name === 'Ashadha') return afterEkadashi || p.masa.isAdhika
  if (name === 'Shravana' || name === 'Bhadrapada' || name === 'Ashvina') return true
  if (name === 'Kartika') return beforeEkadashi
  return false
}
/** Activities that classical texts bar during Kharmas and while Guru/Shukra are combust. */
const SAMSKARA_ACTIVITIES = new Set<ActivityId>(['marriage', 'property'])

/**
 * Seasonal prohibitions read at sunrise: Kharmas and the asta of Jupiter or
 * Venus. They bar marriage and griha-pravesha outright.
 */
export function seasonalProhibitions(
  activity: ActivityId,
  jd: number,
  system: AyanamsaSystem,
  p?: Panchanga,
): Finding[] {
  if (!SAMSKARA_ACTIVITIES.has(activity)) return []
  const findings: Finding[] = []
  const sun = siderealGrahaLongitude('Sun', jd, system)
  const sunRashi = Math.floor(sun / 30)
  if (KHARMAS_SUN_RASHIS.has(sunRashi)) {
    findings.push({ key: 'kharmas', weight: -30, block: true })
  }
  // Both rules apply to weddings only; griha-pravesha has its own seasonal rules.
  if (activity === 'marriage') {
    if (sunRashi === KANYA_SUN_RASHI) findings.push({ key: 'kanyaSun', weight: -30, block: true })
    if (p && inChaturmas(p)) findings.push({ key: 'chaturmas', weight: -30, block: true })
  }
  // Angular separation from the Sun, the short way round (0-180).
  const sep = (g: 'Jupiter' | 'Venus') => {
    const d = Math.abs(norm360(siderealGrahaLongitude(g, jd, system) - sun))
    return d > 180 ? 360 - d : d
  }
  if (sep('Jupiter') < GURU_ASTA_ARC) findings.push({ key: 'guruAsta', weight: -30, block: true })
  if (sep('Venus') < SHUKRA_ASTA_ARC) findings.push({ key: 'shukraAsta', weight: -30, block: true })
  return findings
}

export interface Verdict {
  score: number
  blocked: boolean
  findings: Finding[]
}

function tally(findings: Finding[]): Verdict {
  return {
    score: findings.reduce((s, f) => s + f.weight, 0),
    blocked: findings.some((f) => f.block),
    findings,
  }
}

// ---------------------------------------------------------------------------
// 1. Panchanga shuddhi
// ---------------------------------------------------------------------------

/**
 * Assess a moment's five limbs against an activity. The limbs are read at
 * `jd` (not at sunrise), so the same function serves both the day screen and
 * a specific clock time.
 */
export function panchangaShuddhi(
  activity: ActivityId,
  jd: number,
  vara: number,
  system: AyanamsaSystem,
): Verdict {
  return shuddhiFromLimbs(activity, limbsAt(jd, system), vara)
}

/** The five limbs' raw indices at an instant: no start/end root searches. */
interface Limbs {
  /** 1-30 */
  tithi: number
  /** 1-27 */
  nakshatra: number
  /** 1-27 */
  yoga: number
  /** 0-59 */
  karana: number
}

function limbsAt(jd: number, system: AyanamsaSystem): Limbs {
  const tithi = tithiIndexAt(jd).index
  return {
    tithi,
    nakshatra: nakshatraIndexAt(jd, system).index,
    yoga: yogaIndexAt(jd, system),
    karana: karanaPositionAt(jd).position,
  }
}

function shuddhiFromLimbs(activity: ActivityId, limbs: Limbs, vara: number): Verdict {
  const rules = ACTIVITY_RULES[activity]
  const findings: Finding[] = []

  // --- Tithi ---------------------------------------------------------------
  const tithi = { index: limbs.tithi, indexInPaksha: limbs.tithi <= 15 ? limbs.tithi : limbs.tithi - 15 }
  const cls = tithiClass(tithi.indexInPaksha)
  const isAmavasya = tithi.index === 30
  if (isAmavasya) {
    findings.push({ key: 'tithiAmavasya', weight: -25, block: true })
  } else if (cls === 'rikta') {
    // Published wedding almanacs open Rikta days when nakshatra, yoga and karana are clean,
    // so for weddings it weighs heavily rather than excluding the day.
    findings.push({
      key: 'tithiRikta',
      weight: -25,
      block: activity !== 'marriage',
      vars: { n: tithi.indexInPaksha },
    })
  } else if (rules.avoidTithis?.includes(tithi.indexInPaksha)) {
    findings.push({ key: 'tithiExtra', weight: -10, vars: { n: tithi.indexInPaksha } })
  } else {
    // Pūrṇā (5/10/15) and Jayā (3/8/13) are strongest; Nandā/Bhadrā are good.
    const w = cls === 'purna' || cls === 'jaya' ? 12 : 8
    findings.push({ key: 'tithiGood', weight: w, vars: { cls } })
  }

  // --- Vara ----------------------------------------------------------------
  if (rules.avoidVaras?.includes(vara)) {
    // For the weighty samskaras a forbidden weekday rules the day out; for
    // everyday work it only weighs against it.
    findings.push({ key: 'varaAvoid', weight: -20, block: rules.strictVara === true, vars: { lord: VARA_LORD[vara] } })
  } else if (rules.varas.includes(vara)) {
    findings.push({ key: 'varaGood', weight: 8, vars: { lord: VARA_LORD[vara] } })
  } else {
    findings.push({ key: 'varaNeutral', weight: 0, vars: { lord: VARA_LORD[vara] } })
  }

  // --- Nakshatra -----------------------------------------------------------
  const nak = { index: limbs.nakshatra }
  const nClass = NAKSHATRA_CLASS[nak.index - 1]
  const suits = rules.nakshatraClasses.includes(nClass) || (rules.nakshatras?.includes(nak.index) ?? false)
  // Marriage uses an explicit list only; classes are empty by design.
  if (suits) {
    findings.push({ key: 'nakshatraGood', weight: 15, vars: { cls: nClass, index: nak.index } })
  } else if (activity === 'marriage') {
    // Only the eleven vivaha nakshatras are admitted for a wedding.
    findings.push({ key: 'nakshatraNotMarriage', weight: -25, block: true, vars: { index: nak.index } })
  } else if (nClass === 'tikshna' || nClass === 'ugra') {
    findings.push({ key: 'nakshatraBad', weight: -12, vars: { cls: nClass, index: nak.index } })
  } else {
    findings.push({ key: 'nakshatraNeutral', weight: -3, vars: { cls: nClass, index: nak.index } })
  }
  if (nak.index === 8 && activity !== 'marriage') {
    findings.push({ key: 'pushya', weight: 6 })
  }

  // --- Yoga ----------------------------------------------------------------
  const yoga = { index: limbs.yoga }
  if (yoga.index === VYATIPATA || yoga.index === VAIDHRITI || (activity === 'marriage' && MARRIAGE_BARRED_YOGAS.has(yoga.index))) {
    findings.push({ key: 'yogaBlock', weight: -25, block: true, vars: { index: yoga.index } })
  } else if (MINOR_BAD_YOGAS.has(yoga.index)) {
    findings.push({ key: 'yogaBad', weight: -6, vars: { index: yoga.index } })
  } else if (GOOD_YOGAS.has(yoga.index)) {
    findings.push({ key: 'yogaGood', weight: 5, vars: { index: yoga.index } })
  }

  // --- Karana --------------------------------------------------------------
  const karana = { position: limbs.karana, isVishti: isVishti(limbs.karana) }
  if (karana.isVishti) {
    findings.push({ key: 'karanaVishti', weight: -25, block: true })
  } else if (karana.position >= 57 || karana.position === 0) {
    // Shakuni, Chatushpada, Naga, Kimstughna — the fixed karanas.
    findings.push({ key: 'karanaGood', weight: -6, vars: { fixed: 1 } })
  } else {
    findings.push({ key: 'karanaGood', weight: 4 })
  }

  return tally(findings)
}

// ---------------------------------------------------------------------------
// 2. Tara bala and chandra bala
// ---------------------------------------------------------------------------

/** The nine taras, counted from the janma nakshatra. 1-based within the cycle. */
export const TARA_NAMES = [
  'Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyari', 'Sadhaka', 'Vadha', 'Maitra', 'Parama-Maitra',
] as const

/** Which taras are favourable: Sampat, Kshema, Sadhaka, Maitra, Parama-Maitra. */
const GOOD_TARA = new Set([1, 3, 5, 7, 8])

/**
 * Tara of today's nakshatra from the birth nakshatra.
 * Count inclusively from birth to today, then take mod 9.
 */
export function taraOf(birthNakshatra: number, todayNakshatra: number): number {
  const count = ((todayNakshatra - birthNakshatra + 27) % 27) + 1
  return ((count - 1) % 9) // 0-based index into TARA_NAMES
}

export function taraBala(birthNakshatra: number, todayNakshatra: number): Finding {
  const t = taraOf(birthNakshatra, todayNakshatra)
  const good = GOOD_TARA.has(t)
  return {
    key: good ? 'taraGood' : 'taraBad',
    weight: good ? 10 : -15,
    vars: { tara: TARA_NAMES[t], n: t + 1 },
  }
}

/**
 * Chandra bala: the Moon's rashi counted from the janma rashi (inclusive).
 * Favourable: 1, 3, 6, 7, 10, 11. Unfavourable: 2, 4, 5, 8, 9, 12.
 */
const GOOD_CHANDRA = new Set([1, 3, 6, 7, 10, 11])
export function chandraBala(birthRashi: number, moonRashi: number): Finding {
  const house = ((moonRashi - birthRashi + 12) % 12) + 1
  const good = GOOD_CHANDRA.has(house)
  return {
    key: good ? 'chandraGood' : 'chandraBad',
    weight: good ? 10 : -15,
    vars: { house },
  }
}

// ---------------------------------------------------------------------------
// 3. Lagna shuddhi
// ---------------------------------------------------------------------------

const NATURAL_BENEFICS = ['Jupiter', 'Venus', 'Mercury', 'Moon'] as const
const NATURAL_MALEFICS = ['Sun', 'Mars', 'Saturn'] as const

function houseFrom(lagnaRashi: number, rashi: number): number {
  return ((rashi - lagnaRashi + 12) % 12) + 1
}

/**
 * Assess a clock time's lagna. Implements the general rule of the
 * Muhūrta-cintāmaṇi (Nakṣatra-prakaraṇa 44):
 *
 *   - 8th and 12th from the lagna empty;
 *   - Moon in the 3rd, 6th, 10th or 11th from the lagna;
 *   - lagna joined/aspected by benefics.
 *
 * plus the modality (chara/sthira/dvisvabhava) the activity prefers.
 */
export function lagnaShuddhi(
  activity: ActivityId,
  jd: number,
  latitude: number,
  longitude: number,
  system: AyanamsaSystem,
): Verdict & { lagnaRashi: number; lagnaLongitude: number; moonRashi: number } {
  const rules = ACTIVITY_RULES[activity]
  const findings: Finding[] = []

  const lagnaLon = siderealAscendant(jd, latitude, longitude, system)
  const lagnaRashi = Math.floor(lagnaLon / 30)

  const rashiOf = (lon: number) => Math.floor(norm360(lon) / 30)
  const rahuLon = rahuAt(jd, system).longitude
  const positions = {
    Sun: rashiOf(siderealGrahaLongitude('Sun', jd, system)),
    Moon: rashiOf(siderealGrahaLongitude('Moon', jd, system)),
    Mars: rashiOf(siderealGrahaLongitude('Mars', jd, system)),
    Mercury: rashiOf(siderealGrahaLongitude('Mercury', jd, system)),
    Jupiter: rashiOf(siderealGrahaLongitude('Jupiter', jd, system)),
    Venus: rashiOf(siderealGrahaLongitude('Venus', jd, system)),
    Saturn: rashiOf(siderealGrahaLongitude('Saturn', jd, system)),
    Rahu: rashiOf(rahuLon),
    Ketu: rashiOf(rahuLon + 180),
  }

  // 8th and 12th empty.
  const occupants = (h: number) =>
    (Object.keys(positions) as Array<keyof typeof positions>).filter(
      (g) => houseFrom(lagnaRashi, positions[g]) === h,
    )
  const in8 = occupants(8)
  const in12 = occupants(12)
  if (in8.length > 0) findings.push({ key: 'lagnaBad8', weight: -14, vars: { grahas: in8.join(', ') } })
  if (in12.length > 0) findings.push({ key: 'lagnaBad12', weight: -8, vars: { grahas: in12.join(', ') } })
  if (in8.length === 0 && in12.length === 0) findings.push({ key: 'lagnaGood', weight: 10 })

  // Moon in 3/6/10/11.
  const moonHouse = houseFrom(lagnaRashi, positions.Moon)
  if ([3, 6, 10, 11].includes(moonHouse)) {
    findings.push({ key: 'lagnaMoonGood', weight: 10, vars: { house: moonHouse } })
  } else if (moonHouse === 1 || moonHouse === 7) {
    findings.push({ key: 'lagnaMoonBad', weight: -4, vars: { house: moonHouse } })
  } else {
    findings.push({ key: 'lagnaMoonBad', weight: -8, vars: { house: moonHouse } })
  }

  // Benefics in kendra/trikona from lagna (1, 4, 5, 7, 9, 10) help; malefics in 1/7 hurt.
  const strong = new Set([1, 4, 5, 7, 9, 10])
  const beneficsPlaced = NATURAL_BENEFICS.filter(
    (g) => g !== 'Moon' && strong.has(houseFrom(lagnaRashi, positions[g])),
  )
  if (beneficsPlaced.length > 0) {
    findings.push({ key: 'lagnaBenefic', weight: 6 * Math.min(2, beneficsPlaced.length), vars: { grahas: beneficsPlaced.join(', ') } })
  }
  const maleficsOnAxis = NATURAL_MALEFICS.filter((g) => {
    const h = houseFrom(lagnaRashi, positions[g])
    return h === 1 || h === 7
  })
  if (maleficsOnAxis.length > 0) {
    findings.push({ key: 'lagnaMalefic', weight: -6 * maleficsOnAxis.length, vars: { grahas: maleficsOnAxis.join(', ') } })
  }

  // Modality preferred by the activity.
  if (rules.lagnaModality) {
    const m = rashiModality(lagnaRashi)
    if (rules.lagnaModality.includes(m)) {
      findings.push({ key: 'lagnaModalityGood', weight: 8, vars: { modality: m } })
    } else {
      findings.push({ key: 'lagnaModalityNeutral', weight: -4, vars: { modality: m } })
    }
  }

  return { ...tally(findings), lagnaRashi, lagnaLongitude: lagnaLon, moonRashi: positions.Moon }
}

// ---------------------------------------------------------------------------
// Day-level assessment
// ---------------------------------------------------------------------------

export interface BirthData {
  /** Janma nakshatra, 1-27. */
  nakshatra: number
  /** Janma rashi, 0-11 (0 = Mesha). */
  rashi: number
}

/**
 * Assess a whole civil day for an activity. Panchanga shuddhi is read at
 * sunrise (the Hindu-day anchor); personal bala from the Moon at sunrise.
 */
export function assessDay(
  activity: ActivityId,
  p: Panchanga,
  system: AyanamsaSystem,
  birth?: BirthData | null,
): Verdict {
  if (activity === 'marriage') return assessMarriageDay(p, system, birth)
  const base = panchangaShuddhi(activity, p.sunriseJD, p.vara, system)
  const findings = [...seasonalProhibitions(activity, p.sunriseJD, system, p), ...base.findings]

  if (birth) {
    findings.push(taraBala(birth.nakshatra, p.nakshatra.index))
    findings.push(chandraBala(birth.rashi, p.moonRashi))
  }
  return tally(findings)
}

/** Weekday/tithi findings are read at sunrise; the rest follow the best stretch of the day. */
const SUNRISE_KEYS = new Set<FindingKey>(['varaGood', 'varaAvoid', 'varaNeutral', 'tithiRikta', 'tithiAmavasya'])

const MARRIAGE_NAKSHATRA_SET = new Set(ACTIVITY_RULES.marriage.nakshatras)

/** A clean stretch shorter than this is discarded, as published wedding almanacs do. */
const MIN_CLEAN_MINUTES = 5

/**
 * A wedding day is read across the whole sunrise-to-sunrise span, as published
 * almanacs do: the day is open if some stretch of it has an admitted
 * nakshatra with neither a barred yoga nor Vishti karana running.
 */
function assessMarriageDay(
  p: Panchanga,
  system: AyanamsaSystem,
  birth?: BirthData | null,
): Verdict {
  const seasonal = seasonalProhibitions('marriage', p.sunriseJD, system, p)
  const STEP = MIN_CLEAN_MINUTES / 1440

  // Cheap index lookups only, short-circuiting on the first failing limb.
  let bestJD: number | null = null
  let sawNakshatra = false
  let sawCleanYoga = false
  for (let jd = p.sunriseJD; jd < p.sunriseJD + 1; jd += STEP * 4) {
    if (!MARRIAGE_NAKSHATRA_SET.has(nakshatraIndexAt(jd, system).index)) continue
    sawNakshatra = true
    if (MARRIAGE_BARRED_YOGAS.has(yogaIndexAt(jd, system))) continue
    sawCleanYoga = true
    if (isVishti(karanaPositionAt(jd).position)) continue
    bestJD = jd
    break
  }

  const best = bestJD === null ? null : { verdict: panchangaShuddhi('marriage', bestJD, p.vara, system) }
  if (!best) {
    const findings: Finding[] = [...seasonal]
    if (!sawNakshatra) findings.push({ key: 'nakshatraNotMarriage', weight: -25, block: true, vars: { index: p.nakshatra.index } })
    else if (!sawCleanYoga) findings.push({ key: 'yogaBlock', weight: -25, block: true, vars: { index: p.yoga.index } })
    else findings.push({ key: 'karanaVishti', weight: -25, block: true })
    return tally(findings)
  }

  const atSunrise = panchangaShuddhi('marriage', p.sunriseJD, p.vara, system).findings.filter((f) => SUNRISE_KEYS.has(f.key))
  const limbs = best.verdict.findings.filter((f) => !SUNRISE_KEYS.has(f.key))
  const findings = [...seasonal, ...atSunrise, ...limbs]
  if (birth) {
    findings.push(taraBala(birth.nakshatra, p.nakshatra.index))
    findings.push(chandraBala(birth.rashi, p.moonRashi))
  }
  return tally(findings)
}
// ---------------------------------------------------------------------------
// Clock-time search
// ---------------------------------------------------------------------------

export interface TimedSlot {
  startJD: number
  endJD: number
  lagnaRashi: number
  verdict: Verdict
}

function overlaps(aS: number, aE: number, bS: number, bE: number): boolean {
  return aS < bE && bS < aE
}

/**
 * Pin down where the rising sign actually changes, so a window reads like
 * 11:28 rather than the nearest 15-minute step. `lo`..`hi` brackets the edge.
 */
function refineLagnaEdge(
  lo: number,
  hi: number,
  p: Panchanga,
  system: AyanamsaSystem,
  rashi: number,
  edge: 'start' | 'end',
  limit: number,
): number {
  const inRashi = (jd: number) =>
    Math.floor(siderealAscendant(jd, p.input.latitude, p.input.longitude, system) / 30) === rashi
  let a = Math.max(lo, p.sunriseJD)
  let b = Math.min(hi, p.sunsetJD)
  if (edge === 'start' && inRashi(a)) return Math.max(a, limit)
  if (edge === 'end' && inRashi(b)) return Math.min(b, limit)
  for (let i = 0; i < 20; i++) {
    const mid = (a + b) / 2
    // Start edge: a is outside, b is inside. End edge: a is inside, b is outside.
    if (inRashi(mid) === (edge === 'start')) b = mid
    else a = mid
  }
  return (a + b) / 2
}

/**
 * Walk the daylight hours in 15-minute steps and return the best contiguous
 * windows. Each step is scored on the *moment's own* limbs (so a nakshatra
 * or tithi that changes mid-day is honoured) plus lagna shuddhi, and steps
 * inside Rahu Kaal, Yamaganda, Gulika or Bhadra are penalised or blocked.
 */
export function bestSlots(
  activity: ActivityId,
  p: Panchanga,
  system: AyanamsaSystem,
  birth?: BirthData | null,
  maxSlots = 3,
): TimedSlot[] {
  const STEP = 15 / 1440
  const steps: Array<{ jd: number; verdict: Verdict; lagnaRashi: number }> = []

  const rahu = p.muhurta.find((w) => w.id === 'rahu-kaal')
  const yama = p.muhurta.find((w) => w.id === 'yamaganda')
  const guli = p.muhurta.find((w) => w.id === 'gulika-kaal')
  const abhijit = p.muhurta.find((w) => w.id === 'abhijit-muhurta')

  for (let jd = p.sunriseJD; jd < p.sunsetJD; jd += STEP) {
    const mid = jd + STEP / 2
    const limbs = limbsAt(mid, system)
    const findings = [...shuddhiFromLimbs(activity, limbs, p.vara).findings]
    const lagna = lagnaShuddhi(activity, mid, p.input.latitude, p.input.longitude, system)

    if (birth) {
      findings.push(taraBala(birth.nakshatra, limbs.nakshatra))
      // Chandra bala uses the Moon's rashi at this moment.
      findings.push(chandraBala(birth.rashi, lagna.moonRashi))
    }
    findings.push(...lagna.findings)

    if (rahu && overlaps(jd, jd + STEP, rahu.startJD, rahu.endJD)) {
      findings.push({ key: 'rahuKaal', weight: -30, block: true })
    }
    if (yama && overlaps(jd, jd + STEP, yama.startJD, yama.endJD)) {
      findings.push({ key: 'yamaganda', weight: -15 })
    }
    if (guli && overlaps(jd, jd + STEP, guli.startJD, guli.endJD)) {
      findings.push({ key: 'gulika', weight: -10 })
    }
    if (abhijit && overlaps(jd, jd + STEP, abhijit.startJD, abhijit.endJD)) {
      findings.push({ key: 'abhijit', weight: 10 })
    }

    steps.push({ jd, verdict: tally(findings), lagnaRashi: lagna.lagnaRashi })
  }

  // Group consecutive unblocked steps that share a lagna, then rank by mean score.
  const groups: Array<{ items: typeof steps }> = []
  let cur: typeof steps = []
  for (const s of steps) {
    const sameLagna = cur.length === 0 || cur[cur.length - 1].lagnaRashi === s.lagnaRashi
    if (s.verdict.blocked || !sameLagna) {
      if (cur.length) groups.push({ items: cur })
      cur = []
    }
    if (!s.verdict.blocked) cur.push(s)
  }
  if (cur.length) groups.push({ items: cur })

  // Each step's lagna is read at its midpoint, so a lagna change between two
  // steps lies between their midpoints. That bracket is searched for the
  // exact edge, but a blocked neighbour narrows it: one blocked only by
  // Rahu Kaal up to Rahu Kaal's edge, any other block to the step's own edge.
  const onlyRahuBlocks = (s: (typeof steps)[number]) =>
    s.verdict.findings.every((f) => !f.block || f.key === 'rahuKaal')
  const startBound = (i: number): number => {
    const prev = steps[i - 1]
    const own = steps[i].jd
    if (!prev || !prev.verdict.blocked) return own - STEP / 2
    return rahu && onlyRahuBlocks(prev) ? Math.min(own, Math.max(own - STEP / 2, rahu.endJD)) : own
  }
  const endBound = (i: number): number => {
    const next = steps[i + 1]
    const own = steps[i].jd + STEP
    if (!next || !next.verdict.blocked) return own + STEP / 2
    return rahu && onlyRahuBlocks(next) ? Math.max(own, Math.min(own + STEP / 2, rahu.startJD)) : own
  }

  const slots: TimedSlot[] = groups
    .filter((g) => g.items.length >= 2)
    .map((g) => {
      const first = g.items[0]
      const last = g.items[g.items.length - 1]
      const firstIdx = steps.indexOf(first)
      const lastIdx = steps.indexOf(last)
      // Use the median step's findings as the representative explanation.
      const rep = g.items[Math.floor(g.items.length / 2)]
      const mean = g.items.reduce((s, i) => s + i.verdict.score, 0) / g.items.length
      return {
        startJD: refineLagnaEdge(startBound(firstIdx), first.jd + STEP / 2, p, system, first.lagnaRashi, 'start', p.sunriseJD),
        endJD: refineLagnaEdge(last.jd + STEP / 2, endBound(lastIdx), p, system, first.lagnaRashi, 'end', p.sunsetJD),
        lagnaRashi: first.lagnaRashi,
        verdict: { score: mean, blocked: false, findings: rep.verdict.findings },
      }
    })
    .sort((a, b) => b.verdict.score - a.verdict.score)

  return slots.slice(0, maxSlots)
}
