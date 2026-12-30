/**
 * The muhurta finder.
 *
 * Answers the question people actually ask: *"when should I do X?"* —
 * scanning forward from a chosen date to find the next days and windows
 * that suit a given activity.
 */

import { useMemo, useState } from 'react'
import { computePanchangaCached } from '../lib/panchanga/compute'
import { formatClock, formatISO, parseISO, shiftDate, weekdayShort } from '../state/usePreferences'
import type { Place } from '../state/usePreferences'
import { QualityChip, Segmented, EmptyState } from './ui'
import { useI18n } from '../i18n'
import { tithiDeva } from '../lib/panchanga/names'

/**
 * The activities people look up muhurtas for, and the windows that suit
 * each. The "good windows" list is the union of the auspicious muhurtas
 * plus the day's best tithi and nakshatra.
 */
interface Activity {
  id: string
  label: string
  deva: string
  /** The window ids that are ideal for this activity. */
  windows: string[]
  /** Whether a nakshatra quality matters. */
  nakshatraQuality?: 'good' | 'any'
  /** Whether a tithi quality matters. */
  tithiQuality?: 'good' | 'any'
  note: string
}

const ACTIVITIES: Activity[] = [
  {
    id: 'marriage',
    label: 'Marriage / Wedding',
    deva: 'विवाह',
    windows: ['godhuli-muhurta', 'abhijit-muhurta', 'vijaya-muhurta', 'brahma-muhurta'],
    nakshatraQuality: 'good',
    tithiQuality: 'good',
    note: 'The Godhuli Muhurta (around sunset) is the classic wedding window. Abhijit Muhurta, at solar noon, is the most auspicious single moment of the day.',
  },
  {
    id: 'business',
    label: 'Starting a business',
    deva: 'व्यापार',
    windows: ['vijaya-muhurta', 'brahma-muhurta', 'abhijit-muhurta'],
    tithiQuality: 'good',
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
    tithiQuality: 'good',
    note: 'A vastu-purusha day: the Sun\'s sidereal sign should be in a water or fire sign, and the Moon in a friendly sign.',
  },
  {
    id: 'vehicles',
    label: 'Buying a vehicle',
    deva: 'वाहन क्रय',
    windows: ['vijaya-muhurta', 'abhijit-muhurta'],
    tithiQuality: 'good',
    note: 'The Moon should be in a friendly or neutral sign to the Sun, and the tithi should be auspicious.',
  },
  {
    id: 'groundbreaking',
    label: 'Laying the foundation',
    deva: 'भूमि खोदना',
    windows: ['vijaya-muhurta', 'brahma-muhurta'],
    tithiQuality: 'good',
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
    nakshatraQuality: 'good',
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

/** Nakshatras traditionally considered good for beginning things. */
const GOOD_NAKSHATRAS = new Set([
  'Ashwini', 'Punarvasu', 'Pushya', 'Rohini', 'Mrigashira',
  'Uttara Phalguni', 'Hasta', 'Swati', 'Anuradha', 'Shravana',
  'Uttara Bhadrapada', 'Revati',
])

/** Tithis traditionally considered auspicious for new beginnings. */
const GOOD_TITHIS = new Set([
  'Pratipada', 'Dwitiya', 'Tritiya', 'Panchami', 'Shashthi',
  'Saptami', 'Dashami', 'Ekadashi', 'Trayodashi',
])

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
  const [activityId, setActivityId] = useState('any')
  const [days, setDays] = useState(15)
  const activity = ACTIVITIES.find((a) => a.id === activityId)!

  const results = useMemo(() => {
    const out: Array<{
      iso: string
      score: number
      reasons: string[]
      windows: Array<{ name: string; start: number; end: number; id: string }>
      tithi: string
      nakshatra: string
      paksha: 'shukla' | 'krishna'
      isAdhika: boolean
    }> = []

    for (let i = 0; i < days; i++) {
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

      const matched = p.muhurta.filter((w) => activity.windows.includes(w.id))
      if (matched.length === 0) continue

      const reasons: string[] = []
      let score = matched.length * 10

      if (activity.nakshatraQuality === 'good') {
        if (GOOD_NAKSHATRAS.has(p.nakshatra.name)) {
          score += 15
          reasons.push(tr('reasonNakshatra', { name: hi ? p.nakshatra.deva : p.nakshatra.name }))
        } else {
          score -= 8
        }
      }
      if (activity.tithiQuality === 'good') {
        if (GOOD_TITHIS.has(p.tithi.name)) {
          score += 12
          reasons.push(tr('reasonTithi', { name: hi ? tithiDeva(p.tithi.indexInPaksha, p.tithi.paksha) : p.tithi.name }))
        } else {
          score -= 8
        }
      }
      if (p.masa.isAdhika) {
        score -= 5
        reasons.push(tr('reasonAdhika'))
      }
      // A day with a long tithi (vriddhi) is less crisp for new beginnings.
      if (p.isVriddhi) {
        score -= 3
        reasons.push(tr('reasonVriddhi'))
      }

      out.push({
        iso,
        score,
        reasons,
        windows: matched.map((w) => ({ name: i18n.muhurtaName(w.id, w.name, w.deva), start: w.startJD, end: w.endJD, id: w.id })),
        tithi: `${i18n.paksha(p.tithi.paksha)} ${hi ? tithiDeva(p.tithi.indexInPaksha, p.tithi.paksha) : p.tithi.name}`,
        nakshatra: hi ? p.nakshatra.deva : p.nakshatra.name,
        paksha: p.tithi.paksha,
        isAdhika: p.masa.isAdhika,
      })
    }

    return out.sort((a, b) => b.score - a.score).slice(0, 12)
  }, [date, days, place.latitude, place.longitude, place.zone, ayanamsa, activity, i18n])

  const clock = (jd: number) => i18n.num(formatClock(jd, place.zone, hour12))
  const best = results[0]?.score ?? 1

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
        <Segmented
          options={[7, 15, 30, 60].map((d) => ({ value: d, label: tr('daysN', { n: d }) }))}
          value={days}
          onChange={setDays}
        />
      </div>

      {/* Results */}
      {results.length === 0 ? (
        <EmptyState>{tr('noQualifying', { n: days })}</EmptyState>
      ) : (
        <ol className="space-y-3">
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
                    <p className="mt-1 text-right text-[10px] text-ink-muted">{tr('suitability')}</p>
                  </div>
                </div>

                <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                  {r.windows.map((w) => (
                    <div key={w.id} className="flex items-baseline justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 ring-1 ring-emerald-100">
                      <span className="text-xs font-medium text-emerald-900">{w.name}</span>
                      <span className="text-xs font-semibold tabular-nums text-emerald-700">
                        {clock(w.start)} – {clock(w.end)}
                      </span>
                    </div>
                  ))}
                </div>

                {r.reasons.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5">
                    {r.reasons.map((reason) => (
                      <li key={reason} className="text-[11px] text-ink-muted">· {reason}</li>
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