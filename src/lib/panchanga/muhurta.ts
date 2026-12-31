/**
 * Muhurta — the auspicious and inauspicious windows of the day.
 *
 * A muhurta is a time window, not an instant. The classical scheme divides
 * the day-from-sunrise-to-sunrise into 15 daylight muhurtas of 1/15 of the
 * day each, and the night into 15 more.
 *
 * The three inauspicious windows (Rahu Kaal, Yamaganda, Gulika Kaal) each
 * occupy 1/8 of the *daylight* period, and which eighth they take is
 * determined by the weekday. The table below is the standard one.
 *
 * The auspicious windows are fixed offsets from sunrise, solar noon and
 * sunset.
 */

import type { TimeWindow, RahuKaalPart } from './types'

/** Weekday 0-6 (0 = Sunday), safe for any integer. */
function weekdayIndex(vara: number): number {
  return ((vara % 7) + 7) % 7
}

/** Fraction of the day each inauspicious window occupies. */
const INAUSPICIOUS_PART = 1 / 8

/**
 * Segment number of Rahu Kaal (1-8) for each weekday.
 * Index 0 = Sunday.
 */
export const RAHU_KAAL_SEGMENTS = [8, 2, 7, 5, 6, 4, 3]

/**
 * Segment number of Yamaganda (1-8) for each weekday.
 * Index 0 = Sunday.
 */
export const YAMAGANDA_SEGMENTS = [5, 4, 3, 2, 1, 7, 6]

/**
 * Segment number of Gulika Kaal (1-8) for each weekday.
 * Index 0 = Sunday.
 */
export const GULIKA_SEGMENTS = [7, 6, 5, 4, 3, 2, 1]

/**
 * Compute the three inauspicious windows for a day.
 *
 * @param vara       Weekday index, 0 = Sunday.
 * @param sunriseJD Sunrise (start of the first daylight muhurta).
 * @param sunsetJD  Sunset (end of the last daylight muhurta).
 */
export function inauspiciousWindows(
  vara: number,
  sunriseJD: number,
  sunsetJD: number,
): { rahuKaal: TimeWindow[]; yamaganda: TimeWindow[]; gulika: TimeWindow[] } {
  const dayLength = sunsetJD - sunriseJD
  const part = dayLength * INAUSPICIOUS_PART

  const rahuSeg = RAHU_KAAL_SEGMENTS[weekdayIndex(vara)]
  const yamaSeg = YAMAGANDA_SEGMENTS[weekdayIndex(vara)]
  const guliSeg = GULIKA_SEGMENTS[weekdayIndex(vara)]

  const rahuKaal: TimeWindow[] = [
    {
      id: 'rahu-kaal',
      name: 'Rahu Kaal',
      deva: 'राहु काल',
      startJD: sunriseJD + (rahuSeg - 1) * part,
      endJD: sunriseJD + rahuSeg * part,
      quality: 'inauspicious',
      note: 'Avoid new beginnings, travel and important transactions.',
    },
  ]

  const yamaganda: TimeWindow[] = [
    {
      id: 'yamaganda',
      name: 'Yamaganda',
      deva: 'यमगण्ड',
      startJD: sunriseJD + (yamaSeg - 1) * part,
      endJD: sunriseJD + yamaSeg * part,
      quality: 'inauspicious',
      note: 'Avoid travel and journeys.',
    },
  ]

  const gulika: TimeWindow[] = [
    {
      id: 'gulika-kaal',
      name: 'Gulika Kaal',
      deva: 'गुलिक काल',
      startJD: sunriseJD + (guliSeg - 1) * part,
      endJD: sunriseJD + guliSeg * part,
      quality: 'inauspicious',
      note: 'Generally inauspicious; avoid starting new work.',
    },
  ]

  return { rahuKaal, yamaganda, gulika }
}

/**
 * The auspicious / observance windows.
 *
 * @param sunriseJD Sunrise.
 * @param noonJD    Solar noon (upper culmination of the Sun).
 * @param sunsetJD  Sunset.
 * @param vara      Weekday index, 0 = Sunday.
 */
export function auspiciousWindows(
  sunriseJD: number,
  noonJD: number,
  sunsetJD: number,
  vara: number,
): TimeWindow[] {
  const windows: TimeWindow[] = []
  const dayLength = sunsetJD - sunriseJD
  const minutes = 1 / 1440

  // Brahma Muhurta — 96 to 48 minutes before sunrise. The most auspicious
  // window of the day; the Vedas associate it with Brahma himself.
  windows.push({
    id: 'brahma-muhurta',
    name: 'Brahma Muhurta',
    deva: 'ब्रह्म मुहूर्त',
    startJD: sunriseJD - 96 * minutes,
    endJD: sunriseJD - 48 * minutes,
    quality: 'auspicious',
    note: 'The most auspicious hour of the day. Ideal for study, meditation and starting new work.',
  })

  // Pratah Sandhya — the 48 minutes of twilight ending at sunrise.
  windows.push({
    id: 'pratah-sandhya',
    name: 'Pratah Sandhya',
    deva: 'प्रातः सन्ध्या',
    startJD: sunriseJD - 48 * minutes,
    endJD: sunriseJD,
    quality: 'auspicious',
    note: 'The dawn twilight. Ideal for prayer, japa and morning rituals.',
  })

  // Abhijit Muhurta — the 48 minutes centred on solar noon. Skipped on
  // Wednesdays per the Smarta tradition.
  if (weekdayIndex(vara) !== 3) {
    windows.push({
      id: 'abhijit-muhurta',
      name: 'Abhijit Muhurta',
      deva: 'अभिजित् मुहूर्त',
      startJD: noonJD - 24 * minutes,
      endJD: noonJD + 24 * minutes,
      quality: 'auspicious',
      note: 'The midday star — the most auspicious moment of the day for ceremonies.',
    })
  }

  // Vijaya Muhurta — the 11th of the 15 daylight muhurtas, counted from
  // sunrise. Auspicious for victory and fresh starts.
  const muhurtaLength = dayLength / 15
  windows.push({
    id: 'vijaya-muhurta',
    name: 'Vijaya Muhurta',
    deva: 'विजय मुहूर्त',
    startJD: sunriseJD + 10 * muhurtaLength,
    endJD: sunriseJD + 11 * muhurtaLength,
    quality: 'auspicious',
    note: 'The 11th daylight muhurta. Auspicious for victories, new beginnings and journeys.',
  })

  // Godhuli Muhurta — "cow-dust hour", the 48 minutes centred on sunset.
  windows.push({
    id: 'godhuli-muhurta',
    name: 'Godhuli Muhurta',
    deva: 'गोधूलि मुहूर्त',
    startJD: sunsetJD - 24 * minutes,
    endJD: sunsetJD + 24 * minutes,
    quality: 'auspicious',
    note: 'The hour of cow-dust. Considered auspicious for weddings and evening rituals.',
  })

  // Sayahna Sandhya — the 48 minutes of twilight starting at sunset.
  windows.push({
    id: 'sayahna-sandhya',
    name: 'Sayahna Sandhya',
    deva: 'सायं सन्ध्या',
    startJD: sunsetJD,
    endJD: sunsetJD + 48 * minutes,
    quality: 'auspicious',
    note: 'The evening twilight. Ideal for evening prayers and havan.',
  })

  // Nishita Kaal — the 8th of the 15 night muhurtas. The anchor for
  // night-time observances such as Shivaratri and Janmashtami.
  const nightMuhurta = (sunriseJD + 1 - sunsetJD) / 15
  windows.push({
    id: 'nishita-kaal',
    name: 'Nishita Kaal',
    deva: 'निशित काल',
    startJD: sunsetJD + 7 * nightMuhurta,
    endJD: sunsetJD + 8 * nightMuhurta,
    quality: 'neutral',
    note: 'The 8th night muhurta — the principal time for night observances.',
  })

  return windows
}

/**
 * The "Bhadra" (Vishti karana) window, which blocks certain observances.
 */
export function bhadraWindow(
  vishtiStart: number | null,
  vishtiEnd: number | null,
): TimeWindow | null {
  if (vishtiStart === null || vishtiEnd === null) return null
  return {
    id: 'bhadra',
    name: 'Bhadra (Vishti)',
    deva: 'भद्रा',
    startJD: vishtiStart,
    endJD: vishtiEnd,
    quality: 'inauspicious',
    note: 'The inauspicious Vishti karana. Blocks Holika Dahan and Raksha Bandhan if it runs long.',
  }
}

/**
 * Build the full Rahu Kaal breakdown into its 8 segments, so the UI can show
 * which segment of the day each window occupies.
 */
export function rahuKaalSegments(
  vara: number,
  sunriseJD: number,
  sunsetJD: number,
): RahuKaalPart[] {
  const dayLength = sunsetJD - sunriseJD
  const part = dayLength * INAUSPICIOUS_PART
  const rahuSeg = RAHU_KAAL_SEGMENTS[weekdayIndex(vara)]

  const out: RahuKaalPart[] = []
  for (let seg = 1; seg <= 8; seg++) {
    out.push({
      id: `rahu-segment-${seg}`,
      name: `Part ${seg}`,
      deva: '',
      segment: seg,
      startJD: sunriseJD + (seg - 1) * part,
      endJD: sunriseJD + seg * part,
      quality: seg === rahuSeg ? 'inauspicious' : 'neutral',
      note: seg === rahuSeg ? 'Rahu Kaal falls in this segment.' : '',
    })
  }
  return out
}
