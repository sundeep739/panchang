/**
 * The muhurta finder.
 *
 * Answers the question people actually ask: *"when should I do X?"* —
 * scanning forward from a chosen date to find the next days and windows
 * that suit a given activity.
 */

import { useMemo, useState } from 'react'
import { useIncremental } from '../state/useIncremental'
import { computePanchangaCached } from '../lib/panchanga/compute'
import { formatClock, formatISO, parseISO, shiftDate, weekdayShort } from '../lib/date'
import type { Place } from '../state/usePreferences'
import { QualityChip, Segmented, EmptyState } from './ui'
import { YearPlanner } from './YearPlanner'
import { BirthFinder } from './BirthFinder'
import { useI18n } from '../i18n'
import type { StringKey } from '../i18n/strings'
import { tithiDeva, NAKSHATRAS, RASHIS } from '../lib/panchanga/names'
import {
  assessDay,
  bestSlots,
  type ActivityId,
  type BirthData,
  type Finding,
  type TimedSlot,
} from '../lib/panchanga/election'

const TARA_HI: Record<string, string> = {
  Janma: 'जन्म', Sampat: 'सम्पत्', Vipat: 'विपत्', Kshema: 'क्षेम', Pratyari: 'प्रत्यरि',
  Sadhaka: 'साधक', Vadha: 'वध', Maitra: 'मैत्र', 'Parama-Maitra': 'परम मैत्र',
}

/** Tithi, nakshatra and lagna classes, in Hindi. */
const CLASS_HI: Record<string, string> = {
  nanda: 'नन्दा', bhadra: 'भद्रा', jaya: 'जया', rikta: 'रिक्ता', purna: 'पूर्णा',
  dhruva: 'ध्रुव', chara: 'चर', ugra: 'उग्र', mishra: 'मिश्र', kshipra: 'क्षिप्र', mridu: 'मृदु', tikshna: 'तीक्ष्ण',
  sthira: 'स्थिर', dvisvabhava: 'द्विस्वभाव',
}

/** Findings that come from the clock time (lagna and daily windows), not the day. */
const LAGNA_KEYS = new Set<Finding['key']>([
  'lagnaGood', 'lagnaBad8', 'lagnaBad12', 'lagnaMoonGood', 'lagnaMoonBad',
  'lagnaModalityGood', 'lagnaModalityNeutral', 'lagnaBenefic', 'lagnaMalefic',
  'rahuKaal', 'yamaganda', 'gulika', 'abhijit',
])

/** UI string key for each election finding. */
const FINDING_STRING: Record<Finding['key'], StringKey> = {
  tithiGood: 'fTithiGood',
  tithiRikta: 'fTithiRikta',
  tithiAmavasya: 'fTithiAmavasya',
  tithiExtra: 'fTithiExtra',
  varaGood: 'fVaraGood',
  varaAvoid: 'fVaraAvoid',
  varaNeutral: 'fVaraNeutral',
  nakshatraGood: 'fNakshatraGood',
  nakshatraBad: 'fNakshatraBad',
  nakshatraNeutral: 'fNakshatraNeutral',
  yogaGood: 'fYogaGood',
  yogaBad: 'fYogaBad',
  yogaBlock: 'fYogaBlock',
  karanaGood: 'fKaranaGood',
  karanaVishti: 'fKaranaVishti',
  taraGood: 'fTaraGood',
  taraBad: 'fTaraBad',
  chandraGood: 'fChandraGood',
  chandraBad: 'fChandraBad',
  lagnaGood: 'fLagnaGood',
  lagnaBad8: 'fLagnaBad8',
  lagnaBad12: 'fLagnaBad12',
  lagnaMoonGood: 'fLagnaMoonGood',
  lagnaMoonBad: 'fLagnaMoonBad',
  lagnaModalityGood: 'fLagnaModalityGood',
  lagnaModalityNeutral: 'fLagnaModalityNeutral',
  lagnaBenefic: 'fLagnaBenefic',
  lagnaMalefic: 'fLagnaMalefic',
  rahuKaal: 'fRahuKaal',
  yamaganda: 'fYamaganda',
  gulika: 'fGulika',
  abhijit: 'fAbhijit',
  pushya: 'fPushya',
  kharmas: 'fKharmas',
  guruAsta: 'fGuruAsta',
  shukraAsta: 'fShukraAsta',
  kanyaSun: 'fKanyaSun',
  chaturmas: 'fChaturmas',
  nakshatraNotMarriage: 'fNakshatraNotMarriage',
}

/**
 * The activities people look up muhurtas for, and the windows that suit
 * each. The "good windows" list is the union of the auspicious muhurtas
 * plus the day's best tithi and nakshatra.
 */
interface Activity {
  id: ActivityId
  label: string
  deva: string
  /** The window ids that are ideal for this activity. */
  windows: string[]
  note: string
}

const ACTIVITIES: Activity[] = [
  {
    id: 'marriage',
    label: 'Marriage / Wedding',
    deva: 'विवाह',
    windows: ['godhuli-muhurta', 'abhijit-muhurta', 'vijaya-muhurta', 'brahma-muhurta'],
    note: 'The Godhuli Muhurta (around sunset) is the classic wedding window. Abhijit Muhurta, at solar noon, is the most auspicious single moment of the day.',
  },
  {
    id: 'business',
    label: 'Starting a business',
    deva: 'व्यापार',
    windows: ['vijaya-muhurta', 'brahma-muhurta', 'abhijit-muhurta'],
    note: 'Vijaya Muhurta — the 11th daylight muhurta — is the traditional time to open a shop or launch a venture.',
  },
  {
    id: 'travel',
    label: 'Travel',
    deva: 'यात्रा',
    windows: ['brahma-muhurta', 'pratah-sandhya', 'abhijit-muhurta'],
    note: 'Brahma Muhurta, 96–48 minutes before sunrise, is the best departure time. Avoid the day\'s Yamaganda.',
  },
  {
    id: 'education',
    label: 'Study / Learning',
    deva: 'विद्या',
    windows: ['brahma-muhurta', 'pratah-sandhya', 'abhijit-muhurta', 'vijaya-muhurta'],
    note: 'The early morning muhurtas are the traditional time for study and japa.',
  },
  {
    id: 'property',
    label: 'Buying a home or land',
    deva: 'गृह प्रवेश',
    windows: ['vijaya-muhurta', 'abhijit-muhurta', 'brahma-muhurta'],
    note: 'A vastu-purusha day: the Sun\'s sidereal sign should be in a water or fire sign, and the Moon in a friendly sign.',
  },
  {
    id: 'vehicles',
    label: 'Buying a vehicle',
    deva: 'वाहन क्रय',
    windows: ['vijaya-muhurta', 'abhijit-muhurta'],
    note: 'The Moon should be in a friendly or neutral sign to the Sun, and the tithi should be auspicious.',
  },
  {
    id: 'groundbreaking',
    label: 'Laying the foundation',
    deva: 'भूमि खोदना',
    windows: ['vijaya-muhurta', 'brahma-muhurta'],
    note: 'An auspicious tithi and a strong nakshatra are the requirement.',
  },
  {
    id: 'journey',
    label: 'Beginning a journey',
    deva: 'यात्रा प्रारम्भ',
    windows: ['brahma-muhurta', 'pratah-sandhya', 'vijaya-muhurta'],
    note: 'Never begin a journey during Rahu Kaal or Yamaganda.',
  },
  {
    id: 'medical',
    label: 'Starting treatment',
    deva: 'चिकित्सा',
    windows: ['brahma-muhurta', 'pratah-sandhya', 'abhijit-muhurta'],
    note: 'Brahma Muhurta is the traditional time to begin medical treatment.',
  },
  {
    id: 'agri',
    label: 'Sowing / planting',
    deva: 'बुवाई',
    windows: ['brahma-muhurta', 'pratah-sandhya'],
    note: 'The Moon\'s nakshatra should be a water or plant nakshatra — Rohini, Mrigashira, Punarvasu or Shravana.',
  },
  {
    id: 'any',
    label: 'Any auspicious time',
    deva: 'सामान्य',
    windows: [
      'brahma-muhurta', 'pratah-sandhya', 'abhijit-muhurta',
      'vijaya-muhurta', 'godhuli-muhurta', 'sayahna-sandhya',
    ],
    note: 'All the day\'s auspicious windows, ranked.',
  },
]

export function MuhuratFinder({
  place,
  date,
  onSelectDate,
  ayanamsa,
  hour12,
  showDevanagari,
}: {
  place: Place
  date: string
  onSelectDate: (iso: string) => void
  ayanamsa: 'lahiri' | 'raman' | 'krishnamurti' | 'fagan-bradley' | 'tropical'
  hour12: boolean
  showDevanagari: boolean
}) {
  const i18n = useI18n()
  const { t: tr, hi } = i18n
  const showDeva = showDevanagari && !hi
  const [activityId, setActivityId] = useState<ActivityId>('any')
  const [days, setDays] = useState(15)
  const [view, setView] = useState<'next' | 'year'>('next')
  const [birthNak, setBirthNak] = useState<number | null>(null)
  const [birthRashi, setBirthRashi] = useState<number | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const activity = ACTIVITIES.find((a) => a.id === activityId)!

  const birth: BirthData | null =
    birthNak !== null && birthRashi !== null ? { nakshatra: birthNak, rashi: birthRashi } : null

  type DayResult = {
    iso: string
    score: number
    findings: Finding[]
    slots: TimedSlot[]
    windows: Array<{ name: string; start: number; end: number; id: string }>
    tithi: string
    nakshatra: string
    paksha: 'shukla' | 'krishna'
    isAdhika: boolean
  }

  // Each day costs a full slot search, so the scan runs a few days per tick.
  const scanKey = [view, date, days, place.latitude, place.longitude, place.zone, ayanamsa, activityId, birthNak, birthRashi, i18n.lang].join('|')
  const scan = useIncremental<DayResult | null>(
    scanKey,
    view === 'year' ? 0 : days,
    (i) => {
      const iso = shiftDate(date, i)
      const { year, month, day } = parseISO(iso)
      const p = computePanchangaCached({
        year,
        month,
        day,
        latitude: place.latitude,
        longitude: place.longitude,
        zone: place.zone,
        ayanamsa,
      })

      const verdict = assessDay(activityId, p, ayanamsa, birth)
      // A hard classical prohibition at sunrise (Rikta, Amavasya, Vyatipata,
      // Vaidhriti, Vishti) rules the day out for the work.
      if (verdict.blocked) return null

      const slots = bestSlots(activityId, p, ayanamsa, birth, 3)
      if (slots.length === 0) return null

      let score = verdict.score + slots[0].verdict.score * 0.5
      if (p.masa.isAdhika) score -= 5
      if (p.isVriddhi) score -= 3

      const matched = p.muhurta.filter((w) => activity.windows.includes(w.id))

      return {
        iso,
        score,
        findings: [...verdict.findings],
        slots,
        windows: matched.map((w) => ({ name: i18n.muhurtaName(w.id, w.name, w.deva), start: w.startJD, end: w.endJD, id: w.id })),
        tithi: `${i18n.paksha(p.tithi.paksha)} ${hi ? tithiDeva(p.tithi.indexInPaksha, p.tithi.paksha) : p.tithi.name}`,
        nakshatra: hi ? p.nakshatra.deva : p.nakshatra.name,
        paksha: p.tithi.paksha,
        isAdhika: p.masa.isAdhika,
      }
    },
    3,
  )

  const { results, skipped } = useMemo(() => {
    const found = scan.items.filter((r): r is DayResult => r !== null)
    return {
      results: [...found].sort((a, b) => b.score - a.score).slice(0, 12),
      skipped: scan.items.length - found.length,
    }
  }, [scan.items])

  const clock = (jd: number) => i18n.num(formatClock(jd, place.zone, hour12))
  const lagnaName = (r: number) => (hi ? RASHIS[r].deva : RASHIS[r].name)
  const findingText = (f: Finding) => {
    const vars: Record<string, string | number> = {}
    for (const [k, v] of Object.entries(f.vars ?? {})) {
      if (typeof v !== 'string') vars[k] = v
      else if (k === 'lord') vars[k] = i18n.planet(v)
      else if (k === 'grahas') vars[k] = v.split(', ').map((g) => i18n.planet(g)).join(', ')
      else if (k === 'tara') vars[k] = hi ? TARA_HI[v] ?? v : v
      else vars[k] = hi ? CLASS_HI[v] ?? v : v.charAt(0).toUpperCase() + v.slice(1)
    }
    return tr(FINDING_STRING[f.key], vars)
  }
  const best = Math.max(1, results[0]?.score ?? 1)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading text-3xl">{tr('findMuhurta')}</h2>
        <p className="mt-1 text-sm text-ink-muted">
          {tr('findMuhurtaSub')}
        </p>
      </div>

      {/* Activity picker */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {ACTIVITIES.map((a) => {
          const on = activityId === a.id
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => setActivityId(a.id)}
              aria-pressed={on}
              className={`rounded-2xl border px-3.5 py-3 text-left transition ${
                on
                  ? 'border-saffron-400 bg-gradient-to-br from-saffron-50 to-white shadow-lift ring-1 ring-saffron-300'
                  : 'border-line bg-white/80 shadow-soft hover:-translate-y-px hover:border-line-strong'
              }`}
            >
              <span className={`block text-sm font-semibold ${on ? 'text-saffron-800' : 'text-ink'}`}>{i18n.activityLabel(a.id, a.label)}</span>
              {showDeva && <span className="deva block text-xs text-ink-muted">{a.deva}</span>}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-paper-deep/70 px-4 py-3">
        <p className="max-w-xl text-sm leading-relaxed text-ink-soft">{i18n.activityNote(activity.id, activity.note)}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented<'next' | 'year'>
            options={[{ value: 'next', label: tr('planNext') }, { value: 'year', label: tr('planYear') }]}
            value={view}
            onChange={setView}
          />
          {view === 'next' && (
            <Segmented
              options={[7, 15, 30, 60].map((d) => ({ value: d, label: tr('daysN', { n: d }) }))}
              value={days}
              onChange={setDays}
            />
          )}
        </div>
      </div>

      {/* Optional birth details for tara bala and chandra bala */}
      <div className="rounded-2xl border border-line bg-white/80 px-4 py-3 shadow-soft">
        <p className="text-sm font-semibold text-ink">{tr('birthTitle')}</p>
        <p className="mt-0.5 text-xs text-ink-muted">{tr('birthHint')}</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className="text-xs text-ink-muted">
            {tr('birthNakshatra')}
            <select
              className="mt-1 block w-full rounded-lg border border-line bg-white px-2 py-1.5 text-sm text-ink"
              value={birthNak ?? ''}
              onChange={(e) => setBirthNak(e.target.value === '' ? null : Number(e.target.value))}
            >
              <option value="">{tr('birthNone')}</option>
              {NAKSHATRAS.map((n, idx) => (
                <option key={n.name} value={idx + 1}>
                  {i18n.num(idx + 1)}. {hi ? n.deva : n.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-ink-muted">
            {tr('birthRashi')}
            <select
              className="mt-1 block w-full rounded-lg border border-line bg-white px-2 py-1.5 text-sm text-ink"
              value={birthRashi ?? ''}
              onChange={(e) => setBirthRashi(e.target.value === '' ? null : Number(e.target.value))}
            >
              <option value="">{tr('birthNone')}</option>
              {RASHIS.map((r, idx) => (
                <option key={r.name} value={idx}>
                  {hi ? r.deva : r.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <BirthFinder
          ayanamsa={ayanamsa}
          defaultPlace={place}
          onApply={(nak, rashi) => {
            setBirthNak(nak)
            setBirthRashi(rashi)
          }}
        />
      </div>

      {view === 'year' && (
        <YearPlanner
          place={place}
          ayanamsa={ayanamsa}
          activity={activityId}
          birth={birth}
          startYear={parseISO(date).year}
          onSelectDate={onSelectDate}
        />
      )}

      {/* Results */}
      {view === 'year' ? null : results.length === 0 && scan.done ? (
        <EmptyState>{tr('noQualifying', { n: days })}</EmptyState>
      ) : (
        <ol className="space-y-3">
          <p className="text-[11px] text-ink-muted">{tr('electionNote')}</p>
          {!scan.done && (
            <p className="text-[11px] text-ink-muted" aria-live="polite">
              {tr('scanLoading', { n: i18n.num(scan.items.length), total: i18n.num(days) })}
            </p>
          )}
          {skipped > 0 && <p className="text-[11px] text-ink-muted">{tr('blockedDays', { n: skipped })}</p>}
          {results.map((r, i) => {
            const pct = Math.max(8, Math.round((r.score / best) * 100))
            return (
              <li key={r.iso} className={`card p-4 ${i === 0 ? 'ring-2 ring-emerald-300' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button type="button" onClick={() => onSelectDate(r.iso)} className="group flex items-center gap-3 text-left">
                    <span
                      className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl ${
                        i === 0 ? 'bg-emerald-600 text-white' : 'bg-paper-deep text-ink'
                      }`}
                    >
                      <span className="text-[10px] font-semibold uppercase leading-none opacity-80">
                        {weekdayShort(r.iso, i18n)}
                      </span>
                      <span className="font-display text-lg font-semibold leading-tight">{i18n.num(parseISO(r.iso).day)}</span>
                    </span>
                    <span>
                      <span className="flex items-center gap-2 font-semibold text-ink group-hover:text-saffron-700">
                        {formatISO(r.iso, 'medium', i18n)}
                        {i === 0 && <QualityChip quality="auspicious">{tr('bestMatch')}</QualityChip>}
                      </span>
                      <span className="block text-xs text-ink-muted">
                        <span className={r.paksha === 'shukla' ? 'text-saffron-800' : 'text-night-600'}>{r.tithi}</span>
                        {' · '}
                        {r.nakshatra}
                        {r.isAdhika && <span className="ml-1.5 rounded bg-night-50 px-1 text-[10px] text-night-600">{tr('adhikaShort')}</span>}
                      </span>
                    </span>
                  </button>
                  <div className="w-28 shrink-0 pt-1">
                    <div className="h-1.5 overflow-hidden rounded-full bg-paper-deep">
                      <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1 text-right text-[10px] text-ink-muted">{tr('suitability')} · {tr('scoreLabel', { n: i18n.num(Math.round(r.score)) })}</p>
                  </div>
                </div>

                <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">{tr('bestTimes')}</p>
                <div className="mt-1 grid gap-1.5 sm:grid-cols-2">
                  {r.slots.map((s) => (
                    <div key={s.startJD} className="flex items-baseline justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 ring-1 ring-emerald-100">
                      <span className="text-xs font-medium text-emerald-900">
                        {tr('lagnaLabel')} {lagnaName(s.lagnaRashi)}
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-emerald-700">
                        {clock(s.startJD)} – {clock(s.endJD)}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(open === r.iso ? null : r.iso)}
                  aria-expanded={open === r.iso}
                  className="mt-2 text-[11px] font-medium text-saffron-700 hover:underline"
                >
                  {open === r.iso ? tr('hideDetails') : tr('showDetails')}
                </button>
                {open === r.iso && (
                  <ul className="mt-1 space-y-0.5">
                    {[...r.findings, ...(r.slots[0]?.verdict.findings ?? []).filter((f) => LAGNA_KEYS.has(f.key))].map((f, idx) => (
                      <li key={`${f.key}-${idx}`} className={`text-[11px] ${f.weight < 0 ? 'text-red-700' : f.weight > 0 ? 'text-emerald-800' : 'text-ink-muted'}`}>
                        {f.weight < 0 ? '✕' : f.weight > 0 ? '✓' : '·'} {findingText(f)}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}