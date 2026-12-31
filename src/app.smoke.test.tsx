/**
 * A rendering smoke test.
 *
 * The component tree is rendered to a string with React's server renderer
 * (no DOM required), which exercises every component's render path: any
 * crash, bad hook usage, or undefined access shows up here rather than in
 * the browser.
 */

import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import App from './App'
import { TodayView } from './components/TodayView'
import { MonthView } from './components/MonthView'
import { MuhuratFinder } from './components/MuhuratFinder'
import { FestivalList } from './components/FestivalList'
import { SettingsPanel } from './components/SettingsPanel'
import { AboutPanel } from './components/AboutPanel'
import { LocationPicker } from './components/LocationPicker'
import { LanguageToggle } from './components/LanguageSwitch'
import { I18nProvider } from './i18n'
import { computePanchangaCached } from './lib/panchanga/compute'
import { festivalsFor } from './lib/panchanga/festivals'
import { DEFAULT_PREFERENCES } from './state/usePreferences'

const PLACE = {
  name: 'New Delhi',
  state: 'Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  zone: 'Asia/Kolkata',
}

const DATE = '2026-01-14'

const panchanga = computePanchangaCached({
  year: 2026,
  month: 1,
  day: 14,
  ...PLACE,
})

const festivals = festivalsFor(
  { year: 2026, month: 1, day: 14, ...PLACE },
  panchanga,
)

/**
 * React's server renderer inserts `<!-- -->` between adjacent text nodes,
 * so "January 2026" written as `{month} {year}` renders as
 * "January<!-- -->2026". Strip the markers before matching on text.
 */
function text(html: string): string {
  return html.replace(/<!-- -->/g, '')
}

describe('rendering', () => {
  it('asks for a language on first launch', () => {
    const html = renderToString(<App />)
    expect(html).toContain('Choose your language')
    expect(html).toContain('अपनी भाषा चुनें')
    expect(html).toContain('हिन्दी')
  })

  it('renders the language toggle', () => {
    const html = renderToString(
      <I18nProvider lang="en">
        <LanguageToggle lang="en" onChange={() => {}} label="Language" />
      </I18nProvider>,
    )
    expect(html).toContain('English')
    expect(html).toContain('हिन्दी')
  })

  it('renders the day view in Hindi with Devanagari numerals and names', () => {
    const html = text(
      renderToString(
        <I18nProvider lang="hi">
          <TodayView panchanga={panchanga} festivals={festivals} showDevanagari hour12={false} />
        </I18nProvider>,
      ),
    )
    expect(html).toContain('सूर्योदय')
    expect(html).toContain('सूर्यास्त')
    expect(html).toContain('राहु काल')
    expect(html).toContain('ब्रह्म मुहूर्त')
    expect(html).toContain('पंचांग के पाँच अंग')
    expect(html).toContain(panchanga.nakshatra.deva)
    expect(html).toContain('मकर सङ्क्रान्ति')
    // Times use Devanagari digits.
    expect(html).toMatch(/[०-९]{2}:[०-९]{2}/)
    expect(html).not.toContain('Sunrise')
  })

  it('renders the other views in Hindi', () => {
    const wrap = (el: React.ReactElement) =>
      text(renderToString(<I18nProvider lang="hi">{el}</I18nProvider>))
    expect(
      wrap(
        <MonthView
          place={PLACE}
          date={DATE}
          onSelectDate={() => {}}
          ayanamsa="lahiri"
          purnimanta={false}
          hour12={false}
          showDevanagari
        />,
      ),
    ).toContain('जनवरी')
    expect(
      wrap(
        <MuhuratFinder
          place={PLACE}
          date={DATE}
          onSelectDate={() => {}}
          ayanamsa="lahiri"
          hour12={false}
          showDevanagari
        />,
      ),
    ).toContain('मुहूर्त खोजें')
    expect(wrap(<SettingsPanel prefs={DEFAULT_PREFERENCES} onUpdate={() => {}} onSetPlace={() => {}} onSetCity={() => {}} />)).toContain('सेटिंग्स')
    expect(wrap(<AboutPanel />)).toContain('यह पंचांग कैसे गणित होता है')
  })

  it('renders the day view with the five limbs', () => {
    const html = text(
      renderToString(
        <TodayView
          panchanga={panchanga}
          festivals={festivals}
          showDevanagari
          hour12={false}
        />,
      ),
    )
    // The five limbs.
    expect(html).toContain('Tithi')
    expect(html).toContain('Nakshatra')
    expect(html).toContain('Yoga')
    expect(html).toContain('Karana')
    expect(html).toContain('Vara')
    // The values.
    expect(html).toContain(panchanga.tithi.name)
    expect(html).toContain(panchanga.nakshatra.name)
    expect(html).toContain(panchanga.yoga.name)
    expect(html).toContain(panchanga.karana.name)
    // The rise/set times.
    expect(html).toContain('Sunrise')
    expect(html).toContain('Sunset')
    // The muhurta windows, including the pre-dawn ones.
    expect(html).toContain('Rahu Kaal')
    expect(html).toContain('Brahma Muhurta')
    expect(html).toContain('Pratah Sandhya')
    expect(html).toContain('Vijaya Muhurta')
  })

  it('skips the Abhijit Muhurta on a Wednesday, per the Smarta tradition', () => {
    // 14 January 2026 is a Wednesday.
    expect(panchanga.varaName).toBe('Budhavara')
    const html = text(
      renderToString(
        <TodayView
          panchanga={panchanga}
          festivals={festivals}
          showDevanagari
          hour12={false}
        />,
      ),
    )
    expect(html).not.toContain('Abhijit Muhurta')

    // On a Thursday it is present.
    const thursday = computePanchangaCached({
      year: 2026,
      month: 1,
      day: 15,
      ...PLACE,
    })
    expect(thursday.varaName).toBe('Guruvara')
    const html2 = text(
      renderToString(
        <TodayView
          panchanga={thursday}
          festivals={[]}
          showDevanagari
          hour12={false}
        />,
      ),
    )
    expect(html2).toContain('Abhijit Muhurta')
  })

  it('renders the month view with all the days', () => {
    const html = text(
      renderToString(
        <MonthView
          place={PLACE}
          date="2026-01-14"
          onSelectDate={() => {}}
          ayanamsa="lahiri"
          purnimanta={false}
          hour12={false}
          showDevanagari
        />,
      ),
    )
    expect(html).toMatch(/January.*2026/)
    // The day headers.
    for (const d of ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']) {
      expect(html).toContain(d)
    }
    // A festival should be marked.
    expect(html).toContain('Makar Sankranti')
  })

  it('renders the muhurta finder', () => {
    const html = text(
      renderToString(
        <MuhuratFinder
          place={PLACE}
          date={DATE}
          onSelectDate={() => {}}
          ayanamsa="lahiri"
          hour12={false}
          showDevanagari
        />,
      ),
    )
    expect(html).toContain('Find a muhurta')
    expect(html).toContain('Marriage')
    expect(html).toContain('Best times of day')
    expect(html).toContain('Birth nakshatra')
  })

  it('renders the festival list', () => {
    const html = text(
      renderToString(
        <FestivalList
          place={PLACE}
          date={DATE}
          onSelectDate={() => {}}
          ayanamsa="lahiri"
          purnimanta={false}
        />,
      ),
    )
    expect(html).toContain('Festivals in 2026')
    expect(html).toContain('Makar Sankranti')
  })

  it('renders the settings panel', () => {
    const html = renderToString(
      <SettingsPanel
        prefs={DEFAULT_PREFERENCES}
        onUpdate={() => {}}
        onSetPlace={() => {}}
        onSetCity={() => {}}
      />,
    )
    expect(html).toContain('Ayanamsa')
    expect(html).toContain('Lahiri')
    expect(html).toContain('Amanta')
    expect(html).toContain('Purnimanta')
  })

  it('renders the about panel', () => {
    const html = renderToString(<AboutPanel />)
    expect(html).toContain('How this panchang is computed')
    expect(html).toContain('Tithi')
    expect(html).toContain('Lahiri')
  })

  it('renders the location picker', () => {
    const html = renderToString(
      <LocationPicker place={PLACE} onSelectCity={() => {}} onSelectPlace={() => {}} />,
    )
    expect(html).toContain('New Delhi')
  })
})
