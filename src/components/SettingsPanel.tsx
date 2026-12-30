/**
 * Settings: ayanamsa, month convention, display options.
 */

import { AYANAMSA_SYSTEMS, type AyanamsaSystem } from '../lib/astro/ayanamsa'
import { type Place, type Preferences } from '../state/usePreferences'
import { LocationPicker } from './LocationPicker'
import type { City } from '../lib/location/cities'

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
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-50">Settings</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          These choices affect how the panchang is computed and displayed.
        </p>
      </div>

      {/* Location */}
      <section className="card p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-200">Location</h3>
        <div className="flex flex-wrap items-center gap-3">
          <LocationPicker place={prefs.place} onSelectCity={onSetCity} onSelectPlace={onSetPlace} />
          <div className="text-xs text-slate-500">
            <p>
              {prefs.place.latitude.toFixed(4)}°, {prefs.place.longitude.toFixed(4)}°
            </p>
            <p className="mt-0.5">
              {prefs.place.zone} · {prefs.place.country ?? '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Ayanamsa */}
      <section className="card p-4">
        <h3 className="text-sm font-semibold text-slate-200">Ayanamsa</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
          The offset between the tropical and sidereal zodiacs. It shifts every nakshatra, yoga and
          rashi, and every festival date that depends on them. The <strong>tithi</strong> and
          <strong> karana</strong> are unaffected — they depend on a difference of longitudes, in
          which the offset cancels.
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
                    ? 'border-saffron-500/40 bg-saffron-500/10'
                    : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <input
                  type="radio"
                  name="ayanamsa"
                  checked={active}
                  onChange={() => onUpdate('ayanamsa', key)}
                  className="mt-0.5 h-3.5 w-3.5 accent-saffron-500"
                />
                <span className="min-w-0">
                  <span className="block text-sm text-slate-100">{sys.label}</span>
                  <span className="block text-[11px] text-slate-500">
                    {sys.base.toFixed(5)}° at J2000
                    {key === 'lahiri' && ' — the Government of India / Rashtriya Panchang standard'}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </section>

      {/* Month convention */}
      <section className="card p-4">
        <h3 className="text-sm font-semibold text-slate-200">Lunar month convention</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
          In the <strong>Amanta</strong> system the month begins at the new moon; in{' '}
          <strong>Purnimanta</strong> it begins at the full moon, so the dark fortnight carries the
          next month&rsquo;s name. The astronomy is identical — only the label changes.
        </p>
        <div className="mt-3 flex gap-2">
          {([
            ['amanta', 'Amanta', 'Month begins at the new moon'],
            ['purnimanta', 'Purnimanta', 'Month begins at the full moon'],
          ] as const).map(([key, label, hint]) => (
            <button
              key={key}
              type="button"
              onClick={() => onUpdate('purnimanta', key === 'purnimanta')}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-left transition ${
                (key === 'purnimanta') === prefs.purnimanta
                  ? 'border-saffron-500/40 bg-saffron-500/10'
                  : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
              }`}
            >
              <span className="block text-sm font-medium text-slate-100">{label}</span>
              <span className="block text-[11px] text-slate-500">{hint}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Display */}
      <section className="card p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-200">Display</h3>
        <div className="space-y-2.5">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm text-slate-200">Show Devanagari</span>
              <span className="block text-[11px] text-slate-500">
                Display the Sanskrit names alongside the romanised ones.
              </span>
            </span>
            <input
              type="checkbox"
              checked={prefs.showDevanagari}
              onChange={(e) => onUpdate('showDevanagari', e.target.checked)}
              className="h-4 w-4 shrink-0 accent-saffron-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm text-slate-200">12-hour clock</span>
              <span className="block text-[11px] text-slate-500">
                Show times as 6:09 AM rather than 06:09.
              </span>
            </span>
            <input
              type="checkbox"
              checked={prefs.hour12}
              onChange={(e) => onUpdate('hour12', e.target.checked)}
              className="h-4 w-4 shrink-0 accent-saffron-500"
            />
          </label>
        </div>
      </section>

      {/* Data */}
      <section className="card p-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-200">Data &amp; privacy</h3>
        <p className="text-xs leading-relaxed text-slate-500">
          Everything is computed in your browser — the panchang is never sent anywhere. Your
          preferences are stored in this browser&rsquo;s local storage, and the current date and
          place are reflected in the address bar so the view can be shared or bookmarked.
        </p>
        <button
          type="button"
          onClick={() => {
            localStorage.removeItem('panchang.preferences.v1')
            window.location.reload()
          }}
          className="btn-outline mt-3 text-xs"
        >
          Reset all settings
        </button>
      </section>
    </div>
  )
}
