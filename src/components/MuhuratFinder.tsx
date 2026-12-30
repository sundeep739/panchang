/**
 * The muhurta finder.
 *
 * Answers the question people actually ask: *"when should I do X?"* —
 * scanning forward from a chosen date to find the next days and windows
 * that suit a given activity.
 */

import { useMemo, useState } from 'react'
import { computePanchangaCached } from '../lib/panchanga/compute'
import { formatClock, formatISO, parseISO, shiftDate, weekdayName } from '../state/usePreferences'
import type { Place } from '../state/usePreferences'
import { QualityChip } from './ui'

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
    windows: ['brahma-muhurta', 'pratah-sandhya', 'abhijit-muhurta', 'vijaya-mhurta'],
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
          reasons.push(`${p.nakshatra.name} is a favourable nakshatra`)
        } else {
          score -= 8
        }
      }
      if (activity.tithiQuality === 'good') {
        if (GOOD_TITHIS.has(p.tithi.name)) {
          score += 12
          reasons.push(`${p.tithi.name} is an auspicious tithi`)
        } else {
          score -= 8
        }
      }
      if (p.masa.isAdhika) {
        score -= 5
        reasons.push('Falls in an Adhika (leap) month')
      }
      // A day with a long tithi (vriddhi) is less crisp for new beginnings.
      if (p.isVriddhi) {
        score -= 3
        reasons.push('The tithi is repeated from the previous day')
      }

      out.push({
        iso,
        score,
        reasons,
        windows: matched.map((w) => ({ name: w.name, start: w.startJD, end: w.endJD, id: w.id })),
        tithi: `${p.tithi.paksha === 'shukla' ? 'Shukla' : 'Krishna'} ${p.tithi.name}`,
        nakshatra: p.nakshatra.name,
        paksha: p.tithi.paksha,
        isAdhika: p.masa.isAdhika,
      })
    }

    return out.sort((a, b) => b.score - a.score).slice(0, 12)
  }, [date, days, place.latitude, place.longitude, place.zone, ayanamsa, activity])

  const clock = (jd: number) => formatClock(jd, place.zone, hour12)

  return (
    <div className="space-y-6">
      {/* Activity picker */}
      <div>
        <h2 className="text-sm font-semibold text-slate-200">What are you planning?</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Pick an activity to rank the coming days by how auspicious they are for it.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ACTIVITIES.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setActivityId(a.id)}
              className={`rounded-xl border px-3 py-2 text-left transition ${
                activityId === a.id
                  ? 'border-saffron-500/50 bg-saffron-500/12 text-saffron-200'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
              }`}
            >
              <span className="block text-sm font-medium">{a.label}</span>
              {showDevanagari && (
                <span className="deva block text-[11px] opacity-70">{a.deva}</span>
              )}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-400">{activity.note}</p>
      </div>

      {/* Search window */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="label">Search the next</span>
        {[7, 15, 30, 60].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDays(d)}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              days === d ? 'bg-white/12 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {d} days
          </button>
        ))}
      </div>

      {/* Results */}
      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-500">
          No qualifying days in the next {days} days.
        </div>
      ) : (
        <div className="space-y-2.5">
          {results.map((r, i) => (
            <div key={r.iso} className="card card-hover p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectDate(r.iso)}
                    className="text-left transition hover:text-saffron-300"
                  >
                    <p className="value text-[15px]">
                      {i === 0 && (
                        <span className="mr-1.5 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                          Best
                        </span>
                      )}
                      {formatISO(r.iso, 'medium')}
                    </p>
                    <p className="text-xs text-slate-500">{weekdayName(r.iso)}</p>
                  </button>
                  <p className="mt-1.5 text-xs text-slate-400">
                    <span className={r.paksha === 'shukla' ? 'text-amber-200/90' : 'text-indigo-200/80'}>
                      {r.tithi}
                    </span>
                    <span className="mx-1.5 text-slate-600">·</span>
                    {r.nakshatra}
                    {r.isAdhika && (
                      <span className="ml-1.5 rounded bg-violet-500/20 px-1 text-[10px] text-violet-300">
                        Adhika
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {r.windows.map((w) => (
                    <QualityChip key={w.id} quality="auspicious">
                      {w.name}
                    </QualityChip>
                  ))}
                </div>
              </div>

              {/* The actual times */}
              <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                {r.windows.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-baseline justify-between gap-2 rounded-lg bg-emerald-500/8 px-2.5 py-1.5"
                  >
                    <span className="text-xs text-slate-300">{w.name}</span>
                    <span className="text-xs tabular-nums text-emerald-300">
                      {clock(w.start)} – {clock(w.end)}
                    </span>
                  </div>
                ))}
              </div>

              {r.reasons.length > 0 && (
                <ul className="mt-2 space-y-0.5">
                  {r.reasons.map((reason) => (
                    <li key={reason} className="text-[11px] text-slate-500">
                      · {reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
