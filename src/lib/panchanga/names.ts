/**
 * The naming tables of the panchanga.
 *
 * Everything here is classical, fixed vocabulary — the deities and lords of
 * the nakshatras come from the Dharmasindhu / Nirnaya Sindhu tradition.
 */

// ---------------------------------------------------------------------------
// Nakshatras — the 27 lunar mansions
// ---------------------------------------------------------------------------

export interface NakshatraInfo {
  /** Sanskrit name, romanised. */
  name: string
  /** Devanagari name. */
  deva: string
  /** Presiding deity. */
  deity: string
  /** Ruling planet. */
  lord: string
  /** The four padas' deities (gana/charana). */
  padaDeities: [string, string, string, string]
  /** Nature of the nakshatra. */
  nature: 'Deva' | 'Manushya' | 'Rakshasa'
  /** Vimshottari dasha lord. */
  dashaLord: string
}

export const NAKSHATRAS: NakshatraInfo[] = [
  { name: 'Ashwini', deva: 'अश्विनी', deity: 'Ashwini Kumaras', lord: 'Ketu', padaDeities: ['Ashwini Kumaras', 'Ashwini Kumaras', 'Gauri', 'Gauri'], nature: 'Deva', dashaLord: 'Ketu' },
  { name: 'Bharani', deva: 'भरणी', deity: 'Yama', lord: 'Venus', padaDeities: ['Yama', 'Yama', 'Yama', 'Yama'], nature: 'Manushya', dashaLord: 'Venus' },
  { name: 'Krittika', deva: 'कृत्तिका', deity: 'Agni', lord: 'Sun', padaDeities: ['Agni', 'Agni', 'Agni', 'Agni'], nature: 'Rakshasa', dashaLord: 'Sun' },
  { name: 'Rohini', deva: 'रोहिणी', deity: 'Brahma', lord: 'Moon', padaDeities: ['Brahma', 'Brahma', 'Brahma', 'Rohini'], nature: 'Manushya', dashaLord: 'Moon' },
  { name: 'Mrigashira', deva: 'मृगशिरा', deity: 'Soma', lord: 'Mars', padaDeities: ['Soma', 'Soma', 'Soma', 'Soma'], nature: 'Deva', dashaLord: 'Mars' },
  { name: 'Ardra', deva: 'आर्द्रा', deity: 'Rudra', lord: 'Rahu', padaDeities: ['Rudra', 'Rudra', 'Rudra', 'Rudra'], nature: 'Manushya', dashaLord: 'Rahu' },
  { name: 'Punarvasu', deva: 'पुनर्वसु', deity: 'Aditi', lord: 'Jupiter', padaDeities: ['Aditi', 'Aditi', 'Aditi', 'Aditi'], nature: 'Deva', dashaLord: 'Jupiter' },
  { name: 'Pushya', deva: 'पुष्य', deity: 'Brihaspati', lord: 'Jupiter', padaDeities: ['Brihaspati', 'Brihaspati', 'Brihaspati', 'Brihaspati'], nature: 'Deva', dashaLord: 'Jupiter' },
  { name: 'Ashlesha', deva: 'आश्लेषा', deity: 'Naga', lord: 'Mercury', padaDeities: ['Naga', 'Naga', 'Naga', 'Naga'], nature: 'Rakshasa', dashaLord: 'Mercury' },
  { name: 'Magha', deva: 'मघा', deity: 'Pitris', lord: 'Ketu', padaDeities: ['Pitris', 'Pitris', 'Pitris', 'Pitris'], nature: 'Rakshasa', dashaLord: 'Ketu' },
  { name: 'Purva Phalguni', deva: 'पूर्वा फाल्गुनी', deity: 'Bhaaga', lord: 'Venus', padaDeities: ['Bhaaga', 'Bhaaga', 'Bhaaga', 'Bhaaga'], nature: 'Manushya', dashaLord: 'Venus' },
  { name: 'Uttara Phalguni', deva: 'उत्तरा फाल्गुनी', deity: 'Aryaman', lord: 'Sun', padaDeities: ['Aryaman', 'Aryaman', 'Aryaman', 'Aryaman'], nature: 'Manushya', dashaLord: 'Sun' },
  { name: 'Hasta', deva: 'हस्त', deity: 'Savitr', lord: 'Moon', padaDeities: ['Savitr', 'Savitr', 'Savitr', 'Savitr'], nature: 'Deva', dashaLord: 'Moon' },
  { name: 'Chitra', deva: 'चित्रा', deity: 'Tvashtar', lord: 'Mars', padaDeities: ['Tvashtar', 'Tvashtar', 'Tvashtar', 'Tvashtar'], nature: 'Rakshasa', dashaLord: 'Mars' },
  { name: 'Swati', deva: 'स्वाति', deity: 'Vayu', lord: 'Rahu', padaDeities: ['Vayu', 'Vayu', 'Vayu', 'Vayu'], nature: 'Deva', dashaLord: 'Rahu' },
  { name: 'Vishakha', deva: 'विशाखा', deity: 'Indra-Agni', lord: 'Jupiter', padaDeities: ['Indra', 'Indra-Agni', 'Indra', 'Indra-Agni'], nature: 'Rakshasa', dashaLord: 'Jupiter' },
  { name: 'Anuradha', deva: 'अनुराधा', deity: 'Mitra', lord: 'Saturn', padaDeities: ['Mitra', 'Mitra', 'Mitra', 'Mitra'], nature: 'Deva', dashaLord: 'Saturn' },
  { name: 'Jyeshtha', deva: 'ज्येष्ठा', deity: 'Indra', lord: 'Mercury', padaDeities: ['Indra', 'Indra', 'Indra', 'Indra'], nature: 'Rakshasa', dashaLord: 'Mercury' },
  { name: 'Mula', deva: 'मूल', deity: 'Nirriti', lord: 'Ketu', padaDeities: ['Nirriti', 'Nirriti', 'Nirriti', 'Nirriti'], nature: 'Rakshasa', dashaLord: 'Ketu' },
  { name: 'Purva Ashadha', deva: 'पूर्वा आषाढा', deity: 'Apas', lord: 'Venus', padaDeities: ['Apas', 'Apas', 'Apas', 'Apas'], nature: 'Manushya', dashaLord: 'Venus' },
  { name: 'Uttara Ashadha', deva: 'उत्तरा आषाढा', deity: 'Vishvedevas', lord: 'Sun', padaDeities: ['Vishvedevas', 'Vishvedevas', 'Vishvedevas', 'Vishvedevas'], nature: 'Manushya', dashaLord: 'Sun' },
  { name: 'Shravana', deva: 'श्रवण', deity: 'Vishnu', lord: 'Moon', padaDeities: ['Vishnu', 'Vishnu', 'Vishnu', 'Vishnu'], nature: 'Deva', dashaLord: 'Moon' },
  { name: 'Dhanishtha', deva: 'धनिष्ठा', deity: 'Vasus', lord: 'Mars', padaDeities: ['Vasus', 'Vasus', 'Vasus', 'Vasus'], nature: 'Rakshasa', dashaLord: 'Mars' },
  { name: 'Shatabhisha', deva: 'शतभिषा', deity: 'Rahu', lord: 'Rahu', padaDeities: ['Rahu', 'Rahu', 'Rahu', 'Rahu'], nature: 'Rakshasa', dashaLord: 'Rahu' },
  { name: 'Purva Bhadrapada', deva: 'पूर्वा भाद्रपदा', deity: 'Aja Ekapada', lord: 'Jupiter', padaDeities: ['Aja Ekapada', 'Aja Ekapada', 'Aja Ekapada', 'Aja Ekapada'], nature: 'Manushya', dashaLord: 'Jupiter' },
  { name: 'Uttara Bhadrapada', deva: 'उत्तरा भाद्रपदा', deity: 'Ahir Budhnya', lord: 'Saturn', padaDeities: ['Ahir Budhnya', 'Ahir Budhnya', 'Ahir Budhnya', 'Ahir Budhnya'], nature: 'Manushya', dashaLord: 'Saturn' },
  { name: 'Revati', deva: 'रेवती', deity: 'Pushan', lord: 'Mercury', padaDeities: ['Pushan', 'Pushan', 'Pushan', 'Pushan'], nature: 'Deva', dashaLord: 'Mercury' },
]

/** Nakshatra index (1-27) → info. */
export function nakshatraInfo(index: number): NakshatraInfo {
  return NAKSHATRAS[Math.min(26, Math.max(0, index - 1))]
}

// ---------------------------------------------------------------------------
// Rashis — the 12 zodiac signs, sidereal
// ---------------------------------------------------------------------------

export interface RashiInfo {
  name: string
  deva: string
  /** The sign's ruling planet. */
  lord: string
  /** The body of the zodiac the sign corresponds to (tropical equivalent). */
  western: string
}

export const RASHIS: RashiInfo[] = [
  { name: 'Mesha', deva: 'मेष', lord: 'Mars', western: 'Aries' },
  { name: 'Vrishabha', deva: 'वृषभ', lord: 'Venus', western: 'Taurus' },
  { name: 'Mithuna', deva: 'मिथुन', lord: 'Mercury', western: 'Gemini' },
  { name: 'Karka', deva: 'कर्क', lord: 'Moon', western: 'Cancer' },
  { name: 'Simha', deva: 'सिंह', lord: 'Sun', western: 'Leo' },
  { name: 'Kanya', deva: 'कन्या', lord: 'Mercury', western: 'Virgo' },
  { name: 'Tula', deva: 'तुला', lord: 'Venus', western: 'Libra' },
  { name: 'Vrishchika', deva: 'वृश्चिक', lord: 'Mars', western: 'Scorpio' },
  { name: 'Dhanu', deva: 'धनु', lord: 'Jupiter', western: 'Sagittarius' },
  { name: 'Makara', deva: 'मकर', lord: 'Saturn', western: 'Capricorn' },
  { name: 'Kumbha', deva: 'कुंभ', lord: 'Saturn', western: 'Aquarius' },
  { name: 'Meena', deva: 'मीन', lord: 'Jupiter', western: 'Pisces' },
]

export function rashiInfo(index: number): RashiInfo {
  return RASHIS[((index % 12) + 12) % 12]
}

// ---------------------------------------------------------------------------
// Tithis
// ---------------------------------------------------------------------------

export const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
]

export const TITHI_DEVA = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी',
  'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
]

export const TITHI_MEANINGS = [
  'beginning, new start',
  'second, the other',
  'third, effort',
  'fourth, stability',
  'fifth, abundance',
  'sixth, conflict',
  'seventh, learning',
  'eighth, crisis',
  'ninth, fortune',
  'tenth, peak',
  'eleventh, fulfilment',
  'twelfth, completion',
  'thirteenth, preparation',
  'fourteenth, maturity',
  'full moon, fullness',
]

/**
 * Name of a tithi by its index within a paksha (1-15).
 *
 * The 15th tithi of the bright fortnight is Purnima; the 15th of the dark
 * fortnight is Amavasya (index 15 within Krishna paksha, i.e. tithi 30).
 */
export function tithiName(indexInPaksha: number, paksha: 'shukla' | 'krishna'): string {
  if (indexInPaksha === 15) return paksha === 'shukla' ? 'Purnima' : 'Amavasya'
  return TITHI_NAMES[indexInPaksha - 1]
}

export function tithiDeva(indexInPaksha: number, paksha: 'shukla' | 'krishna'): string {
  if (indexInPaksha === 15) return paksha === 'shukla' ? 'पूर्णिमा' : 'अमावस्या'
  return TITHI_DEVA[indexInPaksha - 1]
}

// ---------------------------------------------------------------------------
// Karanas
// ---------------------------------------------------------------------------

/** The seven movable karanas, in cycle order. */
export const MOVABLE_KARANA_NAMES = [
  'Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti',
]

export const MOVABLE_KARANA_DEVA = [
  'बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि',
]

export const MOVABLE_KARANA_MEANINGS = [
  'beginnings, activity',
  'strength, prosperity',
  'variable, changeable',
  'rest, comfort',
  'obstacles, disputes',
  'trade, exchange',
  'inauspicious, obstructed (Vishti/Bhadra)',
]

/**
 * The four fixed karanas.
 *
 * Kimstughna opens the synodic month (it is the first half of Shukla
 * Pratipada); Shakuni, Chatushpada and Naga close it.
 */
export const FIXED_KARANA_NAMES = ['Shakuni', 'Chatushpada', 'Naga', 'Kimstughna']

export const FIXED_KARANA_DEVA = ['शकुनि', 'चतुष्पद', 'नाग', 'किंस्तुघ्न']

export const FIXED_KARANA_MEANINGS = [
  'disease, cruelty',
  'stability, quadrupeds',
  'serpents, punishment',
  'destruction, misfortune',
]

/** All eleven karana names, in their canonical order. */
export const KARANA_NAMES = [
  ...MOVABLE_KARANA_NAMES,
  ...FIXED_KARANA_NAMES,
]

export const KARANA_DEVA = [
  ...MOVABLE_KARANA_DEVA,
  ...FIXED_KARANA_DEVA,
]

export const KARANA_MEANINGS = [
  ...MOVABLE_KARANA_MEANINGS,
  ...FIXED_KARANA_MEANINGS,
]

/**
 * Map a karana position to its name.
 *
 * Positions are **0-based** within the 60-karana synodic month:
 *   - position 0 → Kimstughna (the first half of Shukla Pratipada)
 *   - positions 1–56 → the seven movable karanas, repeated eight times
 *     (position 1 = Bava, 2 = Balava, 3 = Kaulava, …, 7 = Vishti)
 *   - positions 57–59 → Shakuni, Chatushpada, Naga
 */
export function karanaName(position: number): string {
  if (position === 0) return 'Kimstughna'
  if (position >= 57) return FIXED_KARANA_NAMES[position - 57]
  return MOVABLE_KARANA_NAMES[(position - 1) % 7]
}

export function karanaDeva(position: number): string {
  if (position === 0) return 'किंस्तुघ्न'
  if (position >= 57) return FIXED_KARANA_DEVA[position - 57]
  return MOVABLE_KARANA_DEVA[(position - 1) % 7]
}

export function karanaMeaning(position: number): string {
  if (position === 0) return 'destruction, misfortune'
  if (position >= 57) return FIXED_KARANA_MEANINGS[position - 57]
  return MOVABLE_KARANA_MEANINGS[(position - 1) % 7]
}

/**
 * True if this karana is the inauspicious Vishti (Bhadra).
 *
 * Vishti occupies positions 7, 14, 21, 28, 35, 42, 49 and 56.
 */
export function isVishti(position: number): boolean {
  return position >= 1 && position <= 56 && (position - 1) % 7 === 6
}

// ---------------------------------------------------------------------------
// Yogas
// ---------------------------------------------------------------------------

export const YOGA_NAMES = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana',
  'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda',
  'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra',
  'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva',
  'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma',
  'Indra', 'Vaidhriti',
]

export const YOGA_DEVA = [
  'विश्कंभ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन',
  'अतिगण्ड', 'सुकर्म', 'धृति', 'शूल', 'गण्ड',
  'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र',
  'सिद्धि', 'व्यतिपात', 'वरियान', 'परिघ', 'शिव',
  'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म',
  'इन्द्र', 'वैधृति',
]

export const YOGA_MEANINGS = [
  'obstacles, restlessness', 'pleasure, delight', 'life, vitality', 'good fortune',
  'beauty, prosperity', 'fierceness, misbehaviour', 'good deeds, success', 'firmness, resolve',
  'sharpness, illness', 'knot, obstacle', 'growth, increase', 'stability, firmness',
  'obstruction, distress', 'joy, happiness', 'thunderbolt, power', 'attainment, success',
  'upheaval, failure', 'excellence, superior', 'obstruction, closure', 'pure, auspicious',
  'accomplished, perfect', 'achieved, goal', 'auspicious, good', 'bright, pure', 'brahma, expansive',
  'indulgent, powerful', 'supportive, sustaining',
]

export function yogaName(index: number): string {
  return YOGA_NAMES[index - 1] ?? ''
}

export function yogaDeva(index: number): string {
  return YOGA_DEVA[index - 1] ?? ''
}

// ---------------------------------------------------------------------------
// Vars — weekdays, and the hora (planetary hours)
// ---------------------------------------------------------------------------

export const VARA_NAMES = ['Ravivara', 'Somavara', 'Mangalavara', 'Budhavara', 'Guruvara', 'Shukravara', 'Shanivara']
export const VARA_DEVA = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार']
export const VARA_LORDS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']

/** Index 0 = Sunday. */
export function varaForDate(yyyy: number, mm: number, dd: number): number {
  const d = new Date(Date.UTC(yyyy, mm - 1, dd))
  return d.getUTCDay()
}

export function varaName(index: number): string {
  return VARA_NAMES[index % 7]
}

export function varaDeva(index: number): string {
  return VARA_DEVA[index % 7]
}

// ---------------------------------------------------------------------------
// Masses — lunar months
// ---------------------------------------------------------------------------

export const MASA_NAMES = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
  'Ashvina', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna',
]

export const MASA_DEVA = [
  'चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ', 'श्रावण', 'भाद्रपद',
  'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन',
]

/**
 * The lunar month starting at a new moon is named after the sidereal sign
 * the Sun is in at that new moon (the common published-almanac convention).
 */
export const MASA_BY_SUN_SIGN = [
  'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashvina',
  'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna', 'Chaitra',
]

export const RITU_NAMES = ['Vasanta', 'Grishma', 'Varsha', 'Sharad', 'Hemanta', 'Shishira']
export const RITU_DEVA = ['वसन्त', 'ग्रीष्म', 'वर्षा', 'शरद', 'हेमन्त', 'शिशिर']
