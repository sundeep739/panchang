import { useMemo, useState } from 'react'
import { Sun, CalendarDays, Sparkles, Flame, Settings2, Share2, Printer, ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { usePreferences, resetPreferences } from './state/usePreferences'
import { formatISO, weekdayName, weekdayShort, shiftDate, todayISO, parseISO } from './lib/date'
import { ErrorBoundary } from './components/ErrorBoundary'
import { I18nProvider, useI18n } from './i18n'
import type { StringKey } from './i18n/strings'
import { LanguageToggle, LanguageWelcome } from './components/LanguageSwitch'
import { useNowJD } from './state/useNow'
import { computePanchangaCached } from './lib/panchanga/compute'
import { festivalsFor } from './lib/panchanga/festivals'
import { LocationPicker } from './components/LocationPicker'
import { TodayView } from './components/TodayView'
import { MonthView } from './components/MonthView'
import { MuhuratFinder } from './components/MuhuratFinder'
import { FestivalList } from './components/FestivalList'
import { SettingsPanel } from './components/SettingsPanel'
import { AboutPanel } from './components/AboutPanel'

type Tab = 'day' | 'month' | 'muhurat' | 'festivals' | 'settings'

const TABS: Array<{ id: Tab; label: StringKey; Icon: typeof Sun }> = [
  { id: 'day', label: 'tabToday', Icon: Sun },
  { id: 'month', label: 'tabCalendar', Icon: CalendarDays },
  { id: 'muhurat', label: 'tabMuhurta', Icon: Sparkles },
  { id: 'festivals', label: 'tabFestivals', Icon: Flame },
  { id: 'settings', label: 'tabMore', Icon: Settings2 },
]

export default function App() {
  const api = usePreferences()

  // First visit: ask which language to use before showing anything else.
  if (api.prefs.lang === null) {
    return (
      <I18nProvider lang="en">
        <LanguageWelcome onChoose={(l) => api.update('lang', l)} />
      </I18nProvider>
    )
  }

  return (
    <I18nProvider lang={api.prefs.lang}>
      <ErrorBoundary lang={api.prefs.lang} onReset={startOver}>
        <Shell {...api} />
      </ErrorBoundary>
    </I18nProvider>
  )
}

/** Drop stored preferences and the URL state, then reload from scratch. */
function startOver() {
  resetPreferences()
  window.location.assign(window.location.pathname)
}

function Shell({ prefs, update, setPlace, setCity }: ReturnType<typeof usePreferences>) {
  const i18n = useI18n()
  const { t } = i18n
  const [tab, setTab] = useState<Tab>('day')
  const [copied, setCopied] = useState(false)
  const now = useNowJD()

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
  // Before sunrise the Hindu day is still yesterday's; the "now" view only
  // applies inside this panchang's sunrise-to-sunrise span.
  const nowInDay = isToday || (now >= panchanga.sunriseJD && now < panchanga.sunriseJD + 1)
  const go = (iso: string, to: Tab = 'day') => {
    update('date', iso)
    setTab(to)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const share = () => {
    const url = window.location.href
    if (navigator.share) {
      navigator.share({ title: t('appTitle'), url }).catch(() => {})
    } else {
      void navigator.clipboard?.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-xl">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex items-center gap-3 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <img src="./favicon.svg" alt="" className="h-9 w-9 shrink-0 rounded-xl shadow-soft" />
              <div className="min-w-0">
                <h1 className="font-display text-lg font-semibold leading-none text-ink">{t('appTitle')}</h1>
                <p className="mt-0.5 truncate text-[11px] leading-tight text-ink-muted">{t('appTagline')}</p>
              </div>
            </div>

            <nav className="ml-6 hidden items-center gap-1 md:flex no-print" aria-label={t('sections')}>
              {TABS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={tab === id ? 'page' : undefined}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    tab === id ? 'bg-white text-saffron-700 shadow-soft ring-1 ring-line' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t(label)}
                </button>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-1">
              <LanguageToggle lang={i18n.lang} onChange={(l) => update('lang', l)} label={t('language')} />
              <button type="button" onClick={share} className="btn-ghost h-9 w-9 p-0 no-print" title={t('shareTitle')} aria-label={t('share')}>
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-ghost hidden h-9 w-9 p-0 sm:inline-flex no-print"
                title={t('printTitle')}
                aria-label={t('print')}
              >
                <Printer className="h-4 w-4" />
              </button>
              <LocationPicker place={prefs.place} onSelectCity={setCity} onSelectPlace={setPlace} />
            </div>
          </div>

          {/* Date bar */}
          <div className="flex items-center gap-2 pb-3">
            <button
              type="button"
              onClick={() => update('date', shiftDate(prefs.date, -1))}
              className="btn-outline h-9 w-9 shrink-0 p-0"
              aria-label={t('prevDay')}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <label className="relative flex min-w-0 flex-1 cursor-pointer items-baseline gap-2 rounded-xl px-2 py-1 transition hover:bg-white/70">
              <span className="truncate font-display text-lg font-semibold text-ink sm:text-xl">
                <span className="sm:hidden">{weekdayShort(prefs.date, i18n)}, {formatISO(prefs.date, 'short', i18n)} {i18n.num(year)}</span>
                <span className="hidden sm:inline">{weekdayName(prefs.date, i18n)}, {formatISO(prefs.date, 'long', i18n)}</span>
              </span>
              {isToday && <span className="chip shrink-0 bg-saffron-100 px-2 py-0.5 text-[11px] text-saffron-800">{t('today')}</span>}
              <input
                type="date"
                value={prefs.date}
                onChange={(e) => e.target.value && update('date', e.target.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
                aria-label={t('chooseDate')}
              />
            </label>

            {!isToday && (
              <button type="button" onClick={() => update('date', todayISO())} className="btn-outline h-9 shrink-0 px-3 text-xs">
                {t('today')}
              </button>
            )}
            <button
              type="button"
              onClick={() => update('date', shiftDate(prefs.date, 1))}
              className="btn-outline h-9 w-9 shrink-0 p-0"
              aria-label={t('nextDay')}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="pb-nav mx-auto max-w-5xl px-4 pt-6">
        {tab === 'day' && (
          <TodayView
            panchanga={panchanga}
            festivals={festivals}
            showDevanagari={prefs.showDevanagari}
            hour12={prefs.hour12}
            nowJD={nowInDay ? now : null}
            date={prefs.date}
            place={prefs.place}
            ayanamsa={prefs.ayanamsa}
            onSelectDate={(iso) => go(iso)}
          />
        )}

        {tab === 'month' && (
          <MonthView
            place={prefs.place}
            date={prefs.date}
            onSelectDate={(iso) => go(iso)}
            onChangeMonth={(iso) => update('date', iso)}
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
            onSelectDate={(iso) => go(iso)}
            ayanamsa={prefs.ayanamsa}
            hour12={prefs.hour12}
            showDevanagari={prefs.showDevanagari}
          />
        )}

        {tab === 'festivals' && (
          <FestivalList
            place={prefs.place}
            date={prefs.date}
            onSelectDate={(iso: string) => go(iso)}
            ayanamsa={prefs.ayanamsa}
            purnimanta={prefs.purnimanta}
          />
        )}

        {tab === 'settings' && (
          <div className="space-y-10">
            <SettingsPanel prefs={prefs} onUpdate={update} onSetPlace={setPlace} onSetCity={setCity} />
            <AboutPanel />
          </div>
        )}

        <footer className="mt-12 border-t border-line pt-5 text-center text-[11px] leading-relaxed text-ink-faint no-print">
          <p>{t('footer1', { place: prefs.place.name })}</p>
          <p className="mt-1">{t('footer2')}</p>
        </footer>
      </main>

      {/* Mobile tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/90 backdrop-blur-xl md:hidden no-print"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label={t('sections')}
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {TABS.map(({ id, label, Icon }) => {
            const on = tab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id)
                  window.scrollTo({ top: 0 })
                }}
                aria-current={on ? 'page' : undefined}
                className={`flex flex-col items-center gap-0.5 py-2.5 text-[10.5px] font-medium transition ${
                  on ? 'text-saffron-700' : 'text-ink-muted'
                }`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full transition ${on ? 'bg-saffron-100' : ''}`}>
                  <Icon className="h-[18px] w-[18px]" strokeWidth={on ? 2.4 : 2} />
                </span>
                {t(label)}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
