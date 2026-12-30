/**
 * Settings: ayanamsa, month convention, display options.
 */

import { AYANAMSA_SYSTEMS, type AyanamsaSystem } from '../lib/astro/ayanamsa'
import { type Place, type Preferences } from '../state/usePreferences'
import { LocationPicker } from './LocationPicker'
import type { City } from '../lib/location/cities'
import { useI18n } from '../i18n'
import { LanguageToggle } from './LanguageSwitch'

const AYANAMSA_KEYS = {
  lahiri: 'ayLahiri',
  raman: 'ayRaman',
  krishnamurti: 'ayKP',
  'fagan-bradley': 'ayFagan',
  tropical: 'ayTropical',
} as const

export function SettingsPanel({
  prefs,
  onUpdate,
  onSetPlace,
  onSetCity,
}: {
  prefs: Preferences
  onUpdate: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void
  onSetPlace: (place: Place) => void
  onSetCity: (city: City) => void
}) {
  const i18n = useI18n()
  const { t: tr } = i18n
  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading text-3xl">{tr('settings')}</h2>
        <p className="mt-0.5 text-xs text-ink0">
          {tr('settingsSub')}
        </p>
      </div>

      {/* Language */}
      <section className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <h3 className="font-display text-lg font-semibold text-ink">{tr('language')}</h3>
        <LanguageToggle lang={i18n.lang} onChange={(l) => onUpdate('lang', l)} label={tr('language')} />
      </section>

      {/* Location */}
      <section className="card p-4">
        <h3 className="mb-3 font-display text-lg font-semibold text-ink">{tr('location')}</h3>
        <div className="flex flex-wrap items-center gap-3">
          <LocationPicker place={prefs.place} onSelectCity={onSetCity} onSelectPlace={onSetPlace} />
          <div className="text-xs text-ink0">
            <p>
              {i18n.num(prefs.place.latitude.toFixed(4))}°, {i18n.num(prefs.place.longitude.toFixed(4))}°
            </p>
            <p className="mt-0.5">
              {prefs.place.zone} · {prefs.place.country ?? '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Ayanamsa */}
      <section className="card p-4">
        <h3 className="font-display text-lg font-semibold text-ink">{tr('ayanamsa')}</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-ink0">
          {tr('ayanamsaDesc')}
        </p>
        <div className="mt-3 space-y-1.5">
          {(Object.keys(AYANAMSA_SYSTEMS) as AyanamsaSystem[]).map((key) => {
            const sys = AYANAMSA_SYSTEMS[key]
            const active = prefs.ayanamsa === key
            return (
              <label
                key={key}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition ${
                  active
                    ? 'border-saffron-400 bg-saffron-50 ring-1 ring-saffron-200'
                    : 'border-line bg-white hover:border-line-strong'
                }`}
              >
                <input
                  type="radio"
                  name="ayanamsa"
                  checked={active}
                  onChange={() => onUpdate('ayanamsa', key)}
                  className="mt-0.5 h-3.5 w-3.5 accent-saffron-600"
                />
                <span className="min-w-0">
                  <span className="block text-sm text-ink">{tr(AYANAMSA_KEYS[key])}</span>
                  <span className="block text-[11px] text-ink0">
                    {tr('atJ2000', { v: sys.base.toFixed(5) })}
                    {key === 'lahiri' && tr('lahiriNote')}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </section>

      {/* Month convention */}
      <section className="card p-4">
        <h3 className="font-display text-lg font-semibold text-ink">{tr('monthConvention')}</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-ink0">
          {tr('monthConventionDesc')}
        </p>
        <div className="mt-3 flex gap-2">
          {([
            ['amanta', tr('amanta'), tr('amantaHint')],
            ['purnimanta', tr('purnimanta'), tr('purnimantaHint')],
          ] as const).map(([key, label, hint]) => (
            <button
              key={key}
              type="button"
              onClick={() => onUpdate('purnimanta', key === 'purnimanta')}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-left transition ${
                (key === 'purnimanta') === prefs.purnimanta
                  ? 'border-saffron-400 bg-saffron-50 ring-1 ring-saffron-200'
                  : 'border-line bg-white hover:border-line-strong'
              }`}
            >
              <span className="block text-sm font-medium text-ink">{label}</span>
              <span className="block text-[11px] text-ink0">{hint}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Display */}
      <section className="card p-4">
        <h3 className="mb-3 font-display text-lg font-semibold text-ink">{tr('display')}</h3>
        <div className="space-y-2.5">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm text-ink">{tr('showDeva')}</span>
              <span className="block text-[11px] text-ink0">
                {i18n.hi ? tr('showDevaHintHi') : tr('showDevaHint')}
              </span>
            </span>
            <input
              type="checkbox"
              checked={prefs.showDevanagari || i18n.hi}
              disabled={i18n.hi}
              onChange={(e) => onUpdate('showDevanagari', e.target.checked)}
              className="h-4 w-4 shrink-0 accent-saffron-600"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm text-ink">{tr('clock12')}</span>
              <span className="block text-[11px] text-ink0">
                {tr('clock12Hint')}
              </span>
            </span>
            <input
              type="checkbox"
              checked={prefs.hour12}
              onChange={(e) => onUpdate('hour12', e.target.checked)}
              className="h-4 w-4 shrink-0 accent-saffron-600"
            />
          </label>
        </div>
      </section>

      {/* Data */}
      <section className="card p-4">
        <h3 className="mb-2 font-display text-lg font-semibold text-ink">{tr('dataPrivacy')}</h3>
        <p className="text-xs leading-relaxed text-ink0">
          {tr('dataPrivacyDesc')}
        </p>
        <button
          type="button"
          onClick={() => {
            localStorage.removeItem('panchang.preferences.v1')
            window.location.reload()
          }}
          className="btn-outline mt-3 text-xs"
        >
          {tr('resetSettings')}
        </button>
      </section>
    </div>
  )
}
