/**
 * Minimal i18n: English and Hindi (Devanagari).
 *
 * The astronomy layer stays language-neutral (English keys, with Devanagari
 * alongside where it already exists). Components translate at render time
 * through `useI18n()`.
 */

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { STRINGS, type StringKey } from './strings'
import {
  ACTIVITY_HI,
  DEITIES_HI,
  FESTIVAL_NOTES_HI,
  MEANINGS_HI,
  MOON_PHASE_HI,
  MUHURTA_HI,
  NATURE_HI,
  PLANETS_HI,
  RITU_HI,
  SARA_HI,
} from './data'
import { MASA_DEVA, MASA_NAMES } from '../lib/panchanga/names'

export type Lang = 'en' | 'hi'

export const LANGS: Array<{ id: Lang; native: string }> = [
  { id: 'en', native: 'English' },
  { id: 'hi', native: 'हिन्दी' },
]

const DEVA_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९']

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const MONTHS_HI = [
  'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
  'जुलाई', 'अगस्त', 'सितम्बर', 'अक्टूबर', 'नवम्बर', 'दिसम्बर',
]
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार']
const WEEKDAYS_HI_SHORT = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि']

const REGIONS_HI: Record<string, string> = {
  'Tamil Nadu': 'तमिलनाडु', Punjab: 'पंजाब', Kerala: 'केरल', Assam: 'असम',
}

export interface I18n {
  lang: Lang
  hi: boolean
  /** Translate a UI string; `{name}` placeholders are filled from `vars`. */
  t: (key: StringKey, vars?: Record<string, string | number>) => string
  /** Digits in the active script (Devanagari numerals in Hindi). */
  num: (n: number | string) => string
  /** Month name, 1-12. */
  month: (m: number) => string
  /** Weekday name for 0 = Sunday. */
  weekday: (i: number) => string
  weekdayShort: (i: number) => string
  masa: (english: string) => string
  planet: (english: string) => string
  deity: (english: string) => string
  ritu: (english: string) => string
  ayana: (english: string) => string
  sara: (english: string) => string
  paksha: (p: 'shukla' | 'krishna') => string
  moonPhase: (english: string) => string
  meaning: (english: string) => string
  nature: (english: string) => string
  region: (english: string) => string
  muhurtaName: (id: string, english: string, deva?: string) => string
  muhurtaNote: (id: string, english: string) => string
  activityLabel: (id: string, english: string) => string
  activityNote: (id: string, english: string) => string
  festivalName: (english: string, deva: string) => string
  festivalNote: (id: string, english?: string) => string
  countdown: (english: string) => string
  duration: (days: number) => string
}

export function createI18n(lang: Lang): I18n {
  const hi = lang === 'hi'
  const num = (n: number | string) =>
    hi ? String(n).replace(/\d/g, (d) => DEVA_DIGITS[Number(d)]) : String(n)

  return {
    lang,
    hi,
    t: (key, vars) => {
      const entry = STRINGS[key]
      let s = hi ? entry.hi : entry.en
      if (vars) {
        for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(num(v))
      }
      return s
    },
    num,
    month: (m) => (hi ? MONTHS_HI : MONTHS_EN)[m - 1],
    weekday: (i) => (hi ? WEEKDAYS_HI : WEEKDAYS_EN)[i],
    weekdayShort: (i) => (hi ? WEEKDAYS_HI_SHORT[i] : WEEKDAYS_EN[i].slice(0, 3)),
    masa: (name) => {
      const i = MASA_NAMES.indexOf(name)
      return hi && i >= 0 ? MASA_DEVA[i] : name
    },
    planet: (p) => (hi ? PLANETS_HI[p] ?? p : p),
    deity: (d) => (hi ? DEITIES_HI[d] ?? d : d),
    ritu: (r) => (hi ? RITU_HI[r] ?? r : r),
    ayana: (a) => (hi ? (a === 'Uttarayana' ? 'उत्तरायण' : 'दक्षिणायन') : a),
    sara: (s) => (hi ? SARA_HI[s] ?? s : s),
    paksha: (p) => (hi ? (p === 'shukla' ? 'शुक्ल' : 'कृष्ण') : p === 'shukla' ? 'Shukla' : 'Krishna'),
    moonPhase: (n) => (hi ? MOON_PHASE_HI[n] ?? n : n),
    meaning: (m) => (hi ? MEANINGS_HI[m] ?? m : m),
    nature: (n) => (hi ? NATURE_HI[n] ?? n : n),
    region: (r) => (hi ? REGIONS_HI[r] ?? r : r),
    muhurtaName: (id, english, deva) => {
      if (!hi) return english
      if (MUHURTA_HI[id]) return MUHURTA_HI[id].name
      if (id.startsWith('rahu-segment-')) return `भाग ${num(id.slice('rahu-segment-'.length))}`
      return deva || english
    },
    muhurtaNote: (id, english) => (hi ? MUHURTA_HI[id]?.note ?? english : english),
    activityLabel: (id, english) => (hi ? ACTIVITY_HI[id]?.label ?? english : english),
    activityNote: (id, english) => (hi ? ACTIVITY_HI[id]?.note ?? english : english),
    festivalName: (english, deva) => (hi ? deva || english : english),
    festivalNote: (id, english) => (hi ? FESTIVAL_NOTES_HI[id] ?? english ?? '' : english ?? ''),
    countdown: (text) => {
      if (!hi) return text
      if (text === 'now') return 'अभी'
      if (text === 'tomorrow') return 'कल'
      const days = text.match(/^in (\d+) days$/)
      if (days) return `${num(days[1])} दिन में`
      const hm = text.match(/^in (?:(\d+)h)? ?(?:(\d+)m)?$/)
      if (hm) {
        const parts: string[] = []
        if (hm[1]) parts.push(`${num(hm[1])} घंटे`)
        if (hm[2]) parts.push(`${num(hm[2])} मिनट`)
        return `${parts.join(' ')} में`
      }
      return text
    },
    duration: (days) => {
      const total = Math.round(days * 1440)
      const h = Math.floor(total / 60)
      const m = total % 60
      return hi ? `${num(h)} घंटे ${num(m)} मिनट` : `${h}h ${m}m`
    },
  }
}

const Ctx = createContext<I18n | null>(null)
const FALLBACK = createI18n('en')

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo(() => createI18n(lang), [lang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** Falls back to English outside a provider, so components render standalone. */
export function useI18n(): I18n {
  return useContext(Ctx) ?? FALLBACK
}
