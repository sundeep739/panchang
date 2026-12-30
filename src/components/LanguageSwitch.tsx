/**
 * Language controls: the first-run chooser and the compact header toggle.
 */

import { LANGS, type Lang } from '../i18n'

/** Full-screen choice shown on first visit. */
export function LanguageWelcome({ onChoose }: { onChoose: (lang: Lang) => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="card animate-fade-up w-full max-w-md p-7 text-center">
        <img src="./favicon.svg" alt="" className="mx-auto h-14 w-14 rounded-2xl shadow-soft" />
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Panchang · पंचांग</h1>
        <p className="mt-3 text-sm text-ink-soft">Choose your language</p>
        <p className="deva text-sm text-ink-soft">अपनी भाषा चुनें</p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onChoose(l.id)}
              lang={l.id}
              className={`rounded-2xl border border-line-strong bg-white px-4 py-5 text-xl font-semibold text-ink shadow-soft transition hover:-translate-y-px hover:border-saffron-400 hover:bg-saffron-50 ${
                l.id === 'hi' ? 'deva' : ''
              }`}
            >
              {l.native}
            </button>
          ))}
        </div>

        <p className="mt-5 text-[11px] text-ink-muted">
          You can change this any time. <span className="deva">आप इसे कभी भी बदल सकते हैं।</span>
        </p>
      </div>
    </div>
  )
}

/** Compact two-way toggle for the header and settings. */
export function LanguageToggle({
  lang,
  onChange,
  label,
}: {
  lang: Lang
  onChange: (lang: Lang) => void
  label: string
}) {
  return (
    <div className="seg no-print" role="radiogroup" aria-label={label}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          role="radio"
          aria-checked={l.id === lang}
          lang={l.id}
          onClick={() => onChange(l.id)}
          className={`seg-btn ${l.id === lang ? 'seg-btn-on' : ''} ${l.id === 'hi' ? 'deva' : ''}`}
        >
          {l.native}
        </button>
      ))}
    </div>
  )
}
