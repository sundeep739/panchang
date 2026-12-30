/**
 * Festivals — the observance calendar.
 *
 * Each festival is a *predicate* over the panchanga's values. The simple
 * ones are "tithi N of paksha P in masa M" (e.g. Ugadi = Chaitra Shukla 1).
 * The major ones, where a plain sunrise-tithi check gives the wrong date,
 * use the tiebreaker rules below.
 *
 * The tiebreaker families, each citing the muhurta window it is anchored
 * to:
 *
 *  1. **Window-vyapini predicate.** The festival fires on the day where
 *     the target tithi is present at the named muhurta window (Pradosha,
 *     Nishita, Aparahna, Madhyahna, Chandrodaya). `pick` resolves ties when
 *     two consecutive days qualify.
 *
 *  2. **Bhadra-Kaal exclusion.** The Vishti karana ("Bhadra") blocks
 *     Holika Dahan and Raksha Bandhan. Each has its own cut-off for how
 *     late Bhadra may run.
 *
 *  3. **Sunrise fallback.** When neither today nor the adjacent days
 *     qualify (a tithi-kshaya or short-tithi year), fall back to the day
 *     where the tithi is at sunrise, so the festival never disappears.
 *
 *  4. **Nakshatra preference.** Vijayadashami prefers the day where Shravana
 *     nakshatra is at Aparahna.
 */

import type { Paksha } from '../types'
import type { AyanamsaSystem } from '../../astro/ayanamsa'

/** How to resolve a tie when two consecutive days both qualify. */
export type Pick = 'earlier' | 'later'

export type WindowKind = 'sunrise' | 'pradosha' | 'nishita' | 'aparahna' | 'madhyahna' | 'chandrodaya'

export interface FestivalRule {
  /** Stable identifier. */
  id: string
  /** English name. */
  name: string
  /** Devanagari name. */
  deva: string
  /** A short note about the rule or the observance. */
  note?: string
  /** The tithi number within the paksha (1-15). */
  tithi?: number
  /** The paksha. */
  paksha?: Paksha
  /** The lunar month name. */
  masa?: string
  /** Only fire in a non-Adhika month. */
  excludeAdhika?: boolean
  /** The muhurta window the tithi must pervade. */
  window?: WindowKind
  /** Tie-break when two consecutive days qualify. */
  pick?: Pick
  /** True if this is a monthly observance (recurs every month). */
  monthly?: boolean
  /** True if this festival is regional. */
  region?: string
  /**
   * Fire on the day the Sun enters this sidereal rashi (0-11), rather than
   * on a lunar tithi. Used for the Mahasankranti and the festivals tied to
   * them.
   */
  sankrantiRashi?: number
  /** Fire on the day *before* the given rashi's sankranti. */
  sankrantiEveRashi?: number
  /** Fire on the day after the named festival. */
  dayAfterFestival?: string
}

/**
 * The festival rules.
 *
 * Rules with a `window` use the tiebreaker engine. The rest are simple
 * sunrise-tithi predicates.
 */
export const FESTIVAL_RULES: FestivalRule[] = [
  // --- Hindu New Year & major ---
  {
    id: 'ugadi',
    name: 'Ugadi / Gudi Padwa',
    deva: 'उगादि',
    note: 'Hindu New Year. Chaitra Shukla Pratipada — the day after the Sun enters sidereal Mesha.',
    tithi: 1,
    paksha: 'shukla',
    masa: 'Chaitra',
    excludeAdhika: true,
  },
  {
    id: 'gudi_padwa',
    name: 'Gudi Padwa',
    deva: 'गुड़ी पड़वा',
    tithi: 1,
    paksha: 'shukla',
    masa: 'Chaitra',
    excludeAdhika: true,
  },
  {
    id: 'chaitra_navratri',
    name: 'Chaitra Navratri',
    deva: 'चैत्र नवरात्रि',
    tithi: 1,
    paksha: 'shukla',
    masa: 'Chaitra',
    excludeAdhika: true,
  },
  {
    id: 'ram_navami',
    name: 'Rama Navami',
    deva: 'राम नवमी',
    note: "Rama's midday birth — the festival is madhyahna-vyapini.",
    tithi: 9,
    paksha: 'shukla',
    masa: 'Chaitra',
    excludeAdhika: true,
    window: 'madhyahna',
    pick: 'earlier',
  },
  {
    id: 'hanuman_jayanti',
    name: 'Hanuman Jayanti',
    deva: 'हनुमान जयन्ती',
    tithi: 14,
    paksha: 'shukla',
    masa: 'Chaitra',
    excludeAdhika: true,
  },
  {
    id: 'buddha_purnima',
    name: 'Buddha Purnima',
    deva: 'बुद्ध पूर्णिमा',
    tithi: 15,
    paksha: 'shukla',
    masa: 'Vaishakha',
    excludeAdhika: true,
  },
  {
    id: 'akshaya_tritiya',
    name: 'Akshaya Tritiya',
    deva: 'अक्षय तृतीया',
    note: 'The forenoon must be pervaded by the Tritiya.',
    tithi: 3,
    paksha: 'shukla',
    masa: 'Vaishakha',
    excludeAdhika: true,
    window: 'aparahna',
    pick: 'earlier',
  },
  {
    id: 'vata_purnima',
    name: 'Vata Purnima / Jyeshtha Purnima',
    deva: 'वट पूर्णिमा',
    tithi: 15,
    paksha: 'shukla',
    masa: 'Jyeshtha',
    excludeAdhika: true,
  },
  {
    id: 'rath_yatra',
    name: 'Rath Yatra',
    deva: 'रथ यात्रा',
    tithi: 2,
    paksha: 'shukla',
    masa: 'Ashadha',
    excludeAdhika: true,
  },
  {
    id: 'guru_purnima',
    name: 'Guru Purnima',
    deva: 'गुरु पूर्णिमा',
    tithi: 15,
    paksha: 'shukla',
    masa: 'Ashadha',
    excludeAdhika: true,
  },
  {
    id: 'nag_panchami',
    name: 'Nag Panchami',
    deva: 'नाग पञ्चमी',
    tithi: 5,
    paksha: 'shukla',
    masa: 'Shravana',
    excludeAdhika: true,
  },
  {
    id: 'hariyali_teej',
    name: 'Hariyali Teej',
    deva: 'हरियाली तीज',
    tithi: 3,
    paksha: 'shukla',
    masa: 'Shravana',
    excludeAdhika: true,
  },
  {
    id: 'rakhi',
    name: 'Raksha Bandhan',
    deva: 'रक्षा बन्धन',
    note: 'The observance is tied to the afternoon; Bhadra blocks it if it runs too long.',
    tithi: 15,
    paksha: 'shukla',
    masa: 'Shravana',
    excludeAdhika: true,
    window: 'aparahna',
    pick: 'earlier',
  },
  {
    id: 'janmashtami',
    name: 'Krishna Janmashtami',
    deva: 'कृष्ण जन्माष्टमी',
    note: "Krishna's midnight birth — the Ashtami must pervade the Nishita Kaal.",
    tithi: 8,
    paksha: 'krishna',
    masa: 'Bhadrapada',
    excludeAdhika: true,
    window: 'nishita',
    pick: 'later',
  },
  {
    id: 'ganesh_chaturthi',
    name: 'Ganesh Chaturthi',
    deva: 'गणेश चतुर्थी',
    note: "Ganesha's midday birth.",
    tithi: 4,
    paksha: 'shukla',
    masa: 'Bhadrapada',
    excludeAdhika: true,
    window: 'madhyahna',
    pick: 'earlier',
  },
  {
    id: 'anant_chaturdashi',
    name: 'Anant Chaturdashi',
    deva: 'अनन्त चतुर्दशी',
    tithi: 14,
    paksha: 'shukla',
    masa: 'Bhadrapada',
    excludeAdhika: true,
  },
  {
    id: 'vijayadashami',
    name: 'Vijayadashami',
    deva: 'विजयादशमी',
    note: 'The Dashami must pervade the afternoon; Shravana nakshatra is preferred.',
    tithi: 10,
    paksha: 'shukla',
    masa: 'Ashvina',
    excludeAdhika: true,
    window: 'aparahna',
    pick: 'earlier',
  },
  {
    id: 'sharad_purnima',
    name: 'Sharad Purnima',
    deva: 'शरद पूर्णिमा',
    tithi: 15,
    paksha: 'shukla',
    masa: 'Ashvina',
    excludeAdhika: true,
  },
  {
    id: 'karva_chauth',
    name: 'Karva Chauth',
    deva: 'करवा चौथ',
    note: 'The Chaturthi must pervade the moonrise.',
    tithi: 4,
    paksha: 'krishna',
    masa: 'Kartika',
    excludeAdhika: true,
    window: 'chandrodaya',
    pick: 'earlier',
  },
  {
    id: 'dhanteras',
    name: 'Dhanteras',
    deva: 'धनतेरस',
    note: 'The evening (Pradosha) must pervade the Trayodashi.',
    tithi: 13,
    paksha: 'krishna',
    masa: 'Kartika',
    excludeAdhika: true,
    window: 'pradosha',
    pick: 'earlier',
  },
  {
    id: 'naraka_chaturdashi',
    name: 'Naraka Chaturdashi',
    deva: 'नरक चतुर्दशी',
    tithi: 14,
    paksha: 'krishna',
    masa: 'Kartika',
    excludeAdhika: true,
  },
  {
    id: 'diwali',
    name: 'Diwali / Lakshmi Puja',
    deva: 'दीपावली',
    note: 'Diwali is anchored to the Pradosha, so on some years the sunrise tithi is Chaturdashi.',
    tithi: 15,
    paksha: 'krishna',
    masa: 'Kartika',
    excludeAdhika: true,
    window: 'pradosha',
    pick: 'earlier',
  },
  {
    id: 'govardhan_puja',
    name: 'Govardhan Puja',
    deva: 'गोवर्धन पूजा',
    tithi: 1,
    paksha: 'shukla',
    masa: 'Kartika',
    excludeAdhika: true,
  },
  {
    id: 'bhai_dooj',
    name: 'Bhai Dooj',
    deva: 'भाई दूज',
    tithi: 2,
    paksha: 'shukla',
    masa: 'Kartika',
    excludeAdhika: true,
  },
  {
    id: 'devutthana',
    name: 'Devutthana Ekadashi',
    deva: 'देवउत्थान एकादशी',
    tithi: 11,
    paksha: 'shukla',
    masa: 'Kartika',
    excludeAdhika: true,
  },
  {
    id: 'vasant_panchami',
    name: 'Vasant Panchami',
    deva: 'वसन्त पञ्चमी',
    tithi: 5,
    paksha: 'shukla',
    masa: 'Magha',
    excludeAdhika: true,
  },
  {
    id: 'maha_shivaratri',
    name: 'Maha Shivaratri',
    deva: 'महा शिवरात्रि',
    note: "Shiva's midnight birth — the Chaturdashi must pervade the Nishita Kaal.",
    tithi: 14,
    paksha: 'krishna',
    masa: 'Magha',
    excludeAdhika: true,
    window: 'nishita',
    pick: 'earlier',
  },
  {
    id: 'holika_dahan',
    name: 'Holika Dahan',
    deva: 'होलिका दहन',
    note: 'The evening (Pradosha) must pervade the Purnima; Bhadra blocks it if it runs too long.',
    tithi: 15,
    paksha: 'shukla',
    masa: 'Phalguna',
    excludeAdhika: true,
    window: 'pradosha',
    pick: 'later',
  },
  {
    id: 'holi',
    name: 'Holi',
    deva: 'होली',
    note: 'The day after Holika Dahan.',
    tithi: 15,
    paksha: 'shukla',
    masa: 'Phalguna',
    excludeAdhika: true,
  },
  {
    id: 'rama_navami_2',
    name: 'Rama Navami (Chaitra)',
    deva: 'राम नवमी',
    tithi: 9,
    paksha: 'shukla',
    masa: 'Chaitra',
    excludeAdhika: true,
  },

  // --- Solar (sankranti) ---
  {
    id: 'makara_sankranti',
    name: 'Makar Sankranti',
    deva: 'मकर सङ्क्रान्ति',
    note: 'The Sun enters sidereal Makara. The observance is the transit day, unless the transit falls after sunset — then it is the next day.',
    sankrantiRashi: 9,
  },
  {
    id: 'mesha_sankranti',
    name: 'Mesha Sankranti / Vaisakhi',
    deva: 'मेष सङ्क्रान्ति',
    sankrantiRashi: 0,
  },
  {
    id: 'vrishabha_sankranti',
    name: 'Vrishabha Sankranti',
    deva: 'वृषभ सङ्क्रान्ति',
    sankrantiRashi: 1,
  },
  {
    id: 'mithuna_sankranti',
    name: 'Mithuna Sankranti',
    deva: 'मिथुन सङ्क्रान्ति',
    sankrantiRashi: 2,
  },
  {
    id: 'karka_sankranti',
    name: 'Karka Sankranti',
    deva: 'कर्क सङ्क्रान्ति',
    sankrantiRashi: 3,
  },
  {
    id: 'simha_sankranti',
    name: 'Simha Sankranti',
    deva: 'सिंह सङ्क्रान्ति',
    sankrantiRashi: 4,
  },
  {
    id: 'kanya_sankranti',
    name: 'Kanya Sankranti',
    deva: 'कन्या सङ्क्रान्ति',
    sankrantiRashi: 5,
  },
  {
    id: 'tula_sankranti',
    name: 'Tula Sankranti',
    deva: 'तुला सङ्क्रान्ति',
    sankrantiRashi: 6,
  },
  {
    id: 'vrishchika_sankranti',
    name: 'Vrishchika Sankranti',
    deva: 'वृश्चिक सङ्क्रान्ति',
    sankrantiRashi: 7,
  },
  {
    id: 'dhanu_sankranti',
    name: 'Dhanu Sankranti',
    deva: 'धनु सङ्क्रान्ति',
    sankrantiRashi: 8,
  },
  {
    id: 'kumbha_sankranti',
    name: 'Kumbha Sankranti',
    deva: 'कुंभ सङ्क्रान्ति',
    sankrantiRashi: 10,
  },
  {
    id: 'meena_sankranti',
    name: 'Meena Sankranti',
    deva: 'मीन सङ्क्रान्ति',
    sankrantiRashi: 11,
  },

  // --- Regional ---
  {
    id: 'pongal',
    name: 'Pongal / Thai Pongal',
    deva: 'पोंगल',
    note: 'The Tamil harvest festival, celebrated on the day of Makara Sankranti.',
    region: 'Tamil Nadu',
    sankrantiRashi: 9,
  },
  {
    id: 'lohri',
    name: 'Lohri',
    deva: 'लोहड़ी',
    note: 'The eve of Makara Sankranti.',
    region: 'Punjab',
    sankrantiEveRashi: 9,
  },
  {
    id: 'onam',
    name: 'Onam / Thiruvonam',
    deva: 'ओणम्',
    note: 'The Thiruvonam nakshatra at midday in the solar month of Chingam.',
    region: 'Kerala',
  },
  {
    id: 'bihu',
    name: 'Bihu',
    deva: 'बिहु',
    region: 'Assam',
  },
  {
    id: 'vasant_panchami_punjab',
    name: 'Basant Panchami',
    deva: 'बसंत पंचमी',
    region: 'Punjab',
  },

  // --- Monthly observances ---
  {
    id: 'amavasya',
    name: 'Amavasya (New Moon)',
    deva: 'अमावस्या',
    tithi: 15,
    paksha: 'krishna',
    monthly: true,
    window: 'aparahna',
    pick: 'earlier',
  },
  {
    id: 'purnima',
    name: 'Purnima (Full Moon)',
    deva: 'पूर्णिमा',
    tithi: 15,
    paksha: 'shukla',
    monthly: true,
    window: 'aparahna',
    pick: 'earlier',
  },
  {
    id: 'sankashti_chaturthi',
    name: 'Sankashti Chaturthi',
    deva: 'संकष्टी चतुर्थी',
    tithi: 4,
    paksha: 'krishna',
    monthly: true,
    window: 'chandrodaya',
    pick: 'earlier',
  },
  {
    id: 'pradosh_vrat',
    name: 'Pradosh Vrat',
    deva: 'प्रदोष व्रत',
    tithi: 13,
    monthly: true,
    window: 'pradosha',
    pick: 'earlier',
  },
  {
    id: 'masik_shivaratri',
    name: 'Masik Shivaratri',
    deva: 'मासिक शिवरात्रि',
    tithi: 14,
    paksha: 'krishna',
    monthly: true,
    window: 'nishita',
    pick: 'earlier',
  },
  {
    id: 'ekadashi',
    name: 'Ekadashi',
    deva: 'एकादशी',
    note: 'The eleventh tithi of either fortnight. The Smarta tradition counts the Ekadashi that pervades the forenoon (purvaviddha).',
    tithi: 11,
    monthly: true,
  },
]

/** Rules for festivals keyed by id, for quick lookup. */
export const FESTIVAL_BY_ID = new Map(FESTIVAL_RULES.map((r) => [r.id, r]))

/** The mahasankranti (solar ingress) festivals, keyed by rashi index. */
export const SANKRANTI_IDS = [
  'mesha_sankranti', 'vrishabha_sankranti', 'mithuna_sankranti', 'karka_sankranti',
  'simha_sankranti', 'kanya_sankranti', 'tula_sankranti', 'vrishchika_sankranti',
  'dhanu_sankranti', 'makara_sankranti', 'kumbha_sankranti', 'meena_sankranti',
]

export type { AyanamsaSystem }
