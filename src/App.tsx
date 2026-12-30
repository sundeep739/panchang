import { useMemo, useState } from 'react'
import { usePreferences, formatISO, weekdayName, shiftDate, todayISO, parseISO } from './state/usePreferences'
import { computePanchangaCached } from './lib/panchanga/compute'
import { festivalsFor } from './lib/panchanga/festivals'
import { LocationPicker } from './components/LocationPicker'
import { TodayView } from './components/TodayView'
import { MonthView } from './components/MonthView'
import { MuhuratFinder } from './components/MuhuratFinder'
import { FestivalList } from './components/FestivalList'
import { SettingsPanel } from './components/SettingsPanel'
import { AboutPanel } from './components/AboutPanel'

type Tab = 'day' | 'month' | 'muhurat' | 'festivals' | 'settings' | 'about'

const TABS: Array<{ id: Tab; label: string; short: string }> = [
  { id: 'day', label: 'Today', short: 'Day' },
  { id: 'month', label: 'Calendar', short: 'Month' },
  { id: 'muhurat', label: 'Muhurta', short: 'Muhurta' },
  { id: 'festivals', label: 'Festivals', short: 'Festivals' },
  { id: 'settings', label: 'Settings', short: 'Settings' },
  { id: 'about', label: 'About', short: 'About' },
]

export default function App() {
  const { prefs, update, setPlace, setCity } = usePreferences()
  const [tab, setTab] = useState<Tab>('day')

  const { year, month, day } = parseISO(prefs.date)

  const panchanga = useMemo(
    () =>
      computePanchangaCached({
        year,
        month,
        day,
        latitude: prefs.place.latitude,
        longitude: prefs.place.longitude,
        zone: prefs.place.zone,
        ayanamsa: prefs.ayanamsa,
        purnimanta: prefs.purnimanta,
      }),
    [year, month, day, prefs.place, prefs.ayanamsa, prefs.purnimanta],
  )

  const festivals = useMemo(
    () =>
      festivalsFor(
        {
          year,
          month,
          day,
          latitude: prefs.place.latitude,
          longitude: prefs.place.longitude,
          zone: prefs.place.zone,
          ayanamsa: prefs.ayanamsa,
        },
        panchanga,
      ),
    [year, month, day, prefs.place, prefs.ayanamsa, panchanga],
  )

  const isToday = prefs.date === todayISO()

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-indigo-950/85 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex items-center gap-3 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-saffron-400 to-saffron-600 text-lg shadow-[0_2px_12px_-2px_rgba(255,128,16,0.5)]"
                aria-hidden
              >
                🕉
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-[15px] font-semibold leading-tight text-slate-50">
                  Panchang
                </h1>
                <p className="truncate text-[11px] leading-tight text-slate-500">
                  Hindu almanac &amp; muhurat
                </p>
              </div>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const url = window.location.href
                  if (navigator.share) {
                    navigator.share({ title: 'Panchang', url }).catch(() => {
                      void navigator.clipboard?.writeText(url)
                    })
                  } else {
                    void navigator.clipboard?.writeText(url)
                  }
                }}
                className="btn-ghost h-9 w-9 p-0 no-print"
                title="Copy a link to this view"
                aria-label="Share"
              >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.5 6a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM6.5 11a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm7 6a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM7.94 8.62l4.19-2.5a1.5 1.5 0 010 1.76l-4.19 2.5a1.5 1.5 0 010 1.74l4.19 2.5a1.5 1.5 0 11-.94 1.76l-4.19-2.5a1.5 1.5 0 110-2.52l4.19-2.5a1.5 1.5 0 01.94-1.74z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-ghost h-9 w-9 p-0 no-print"
                title="Print or save as PDF"
                aria-label="Print"
              >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M5 4V2.5A.5.5 0 015.5 2h9a.5.5 0 01.5.5V4h1A2.5 2.5 0 0118 6.5v6a.5.5 0 01-1 .5h-1V17a1 1 0 01-1 1H5a1 1 0 01-1-1v-4H3a.5.5 0 01-.5-.5v-6A2.5 2.5 0 015 4h1-.5zm1.5-1h7V3.5h-7V3zM6 13v4h8v-4H6z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              <LocationPicker place={prefs.place} onSelectCity={setCity} onSelectPlace={setPlace} />
            </div>
          </div>

          {/* Date bar */}
          <div className="flex items-center gap-2 pb-3">
            <button
              type="button"
              onClick={() => update('date', shiftDate(prefs.date, -1))}
              className="btn-ghost h-8 w-8 p-0"
              aria-label="Previous day"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M12.79 5.23a.75.75 0 01-.02 1.06L8.83 10l3.94 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <div className="flex min-w-0 flex-1 items-baseline gap-2">
              <input
                type="date"
                value={prefs.date}
                onChange={(e) => e.target.value && update('date', e.target.value)}
                className="input h-8 max-w-[9.5rem] py-0 text-sm"
                aria-label="Date"
              />
              <span className="hidden min-w-0 truncate text-sm text-slate-400 sm:block">
                {weekdayName(prefs.date)}
                <span className="mx-1.5 text-slate-600">·</span>
                {formatISO(prefs.date, 'long')}
              </span>
            </div>

            {!isToday && (
              <button
                type="button"
                onClick={() => update('date', todayISO())}
                className="btn-outline h-8 px-2.5 text-xs"
              >
                Today
              </button>
            )}
            <button
              type="button"
              onClick={() => update('date', shiftDate(prefs.date, 1))}
              className="btn-ghost h-8 w-8 p-0"
              aria-label="Next day"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M7.21 14.77a.75.75 0 01.02-1.06L11.17 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <nav className="-mb-px flex gap-1 overflow-x-auto no-print" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 border-b-2 px-3 py-2 text-sm font-medium transition ${
                  tab === t.id
                    ? 'border-saffron-500 text-saffron-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="hidden sm:inline">{t.label}</span>
                <span className="sm:hidden">{t.short}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-5xl px-4 py-6">
        {tab === 'day' && (
          <TodayView
            panchanga={panchanga}
            festivals={festivals}
            showDevanagari={prefs.showDevanagari}
            hour12={prefs.hour12}
          />
        )}

        {tab === 'month' && (
          <MonthView
            place={prefs.place}
            date={prefs.date}
            onSelectDate={(iso) => {
              update('date', iso)
              setTab('day')
            }}
            ayanamsa={prefs.ayanamsa}
            purnimanta={prefs.purnimanta}
            hour12={prefs.hour12}
            showDevanagari={prefs.showDevanagari}
          />
        )}

        {tab === 'muhurat' && (
          <MuhuratFinder
            place={prefs.place}
            date={prefs.date}
            onSelectDate={(iso) => update('date', iso)}
            ayanamsa={prefs.ayanamsa}
            hour12={prefs.hour12}
            showDevanagari={prefs.showDevanagari}
          />
        )}

        {tab === 'festivals' && (
          <FestivalList
            place={prefs.place}
            date={prefs.date}
            onSelectDate={(iso: string) => {
              update('date', iso)
              setTab('day')
            }}
            ayanamsa={prefs.ayanamsa}
            purnimanta={prefs.purnimanta}
          />
        )}

        {tab === 'settings' && (
          <SettingsPanel
            prefs={prefs}
            onUpdate={update}
            onSetPlace={setPlace}
            onSetCity={setCity}
          />
        )}

        {tab === 'about' && <AboutPanel />}
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-10 pt-4 text-center text-[11px] leading-relaxed text-slate-600 no-print">
        <p>
          Computed astronomically with astronomy-engine · Lahiri ayanamsa (23.85709° at J2000) ·
          the Hindu day runs sunrise to sunrise
        </p>
        <p className="mt-1">
          The panchang is a traditional calendar of astronomical reckoning. Check the day&rsquo;s
          panchang from your own tradition for observance.
        </p>
      </footer>
    </div>
  )
}
