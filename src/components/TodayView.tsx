/**
 * The "Today" view — the full panchang for a single day.
 */

import { rashiInfo, varaDeva, tithiDeva } from '../lib/panchanga/names'
import { toZone } from '../lib/location/timezone'
import type { Panchanga } from '../lib/panchanga/types'
import { Stat, Section, QualityChip, FractionBar } from './ui'
import { formatClock, formatDuration } from '../state/usePreferences'
import { MuhurtaTimeline } from './MuhurtaTimeline'
import { MoonDial } from './MoonDial'

export function TodayView({
  panchanga,
  showDevanagari,
  hour12,
  festivals,
}: {
  panchanga: Panchanga
  showDevanagari: boolean
  hour12: boolean
  festivals: Array<{ id: string; name: string; deva: string; note?: string; kind: string }>
}) {
  const zone = panchanga.zone
  const t = (jd: number | null) => (jd === null ? '—' : formatClock(jd, zone, hour12))

  const moonRashi = rashiInfo(panchanga.moonRashi)
  const sunRashi = rashiInfo(panchanga.sunRashi)
  const rahuRashi = rashiInfo(panchanga.rahu.rashi)

  const major = festivals.filter((f) => f.kind === 'major')
  const observances = festivals.filter((f) => f.kind === 'observance')
  const regional = festivals.filter((f) => f.kind === 'regional')

  // Times falling on another calendar day carry their date, e.g. "12:36 (31 Dec)".
  const sunriseDay = toZone(panchanga.sunriseJD, zone).toISODate()
  const tDated = (jd: number) => {
    const local = toZone(jd, zone)
    return local.toISODate() === sunriseDay ? t(jd) : `${t(jd)} (${local.toFormat('d LLL')})`
  }

  const dayLength = panchanga.sunsetJD - panchanga.sunriseJD
  const nightLength = panchanga.sunriseJD + 1 - panchanga.sunsetJD

  return (
    <div className="space-y-8">
      {/* Festivals banner */}
      {major.length > 0 && (
        <div className="animate-fade-up overflow-hidden rounded-2xl border border-saffron-500/25 bg-gradient-to-br from-saffron-500/15 via-saffron-500/5 to-transparent p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-2xl">🪔</span>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-saffron-200">
                {major.map((f) => f.name).join(' · ')}
              </h2>
              {showDevanagari && (
                <p className="deva text-sm text-saffron-300/80">
                  {major.map((f) => f.deva).join(' · ')}
                </p>
              )}
            </div>
          </div>
          {major.some((f) => f.note) && (
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {major.find((f) => f.note)?.note}
            </p>
          )}
        </div>
      )}

      {/* Sun & Moon */}
      <Section title="Sun & Moon" hint="Times are local to your selected place.">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat label="Sunrise" value={t(panchanga.sunriseJD)} sub="सूर्योदय" />
          <Stat label="Sunset" value={t(panchanga.sunsetJD)} sub="सूर्यास्त" />
          <Stat label="Moonrise" value={t(panchanga.moonriseJD)} sub="चन्द्रोदय" />
          <Stat label="Moonset" value={t(panchanga.moonsetJD)} sub="चन्द्रास्त" />
        </div>

        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          <div className="card flex items-center gap-4 p-3.5">
            <MoonDial
              illumination={panchanga.moonPhase.illumination}
              emoji={panchanga.moonPhase.emoji}
              size={56}
            />
            <div className="min-w-0">
              <p className="value text-sm">{panchanga.moonPhase.name}</p>
              <p className="text-xs text-slate-500">
                {Math.round(panchanga.moonPhase.illumination * 100)}% illuminated · day{' '}
                {panchanga.moonPhase.ageDays.toFixed(1)}
              </p>
            </div>
          </div>
          <div className="card space-y-2 p-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="label">Day length</span>
              <span className="value text-sm">
                {formatDuration(dayLength)}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="label">Night length</span>
              <span className="value text-sm">
                {formatDuration(nightLength)}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="label">Moon in</span>
              <span className="value text-sm">
                {moonRashi.name}
                {showDevanagari && <span className="deva ml-1.5 text-xs text-slate-500">{moonRashi.deva}</span>}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="label">Sun in</span>
              <span className="value text-sm">
                {sunRashi.name}
                {showDevanagari && <span className="deva ml-1.5 text-xs text-slate-500">{sunRashi.deva}</span>}
              </span>
            </div>
          </div>
        </div>
      </Section>

      {/* The five limbs */}
      <Section
        title="The Five Limbs"
        hint="Each limb is reported as it stands at sunrise, with the moment it changes."
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          {/* Tithi */}
          <div className="card space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="label">Tithi</span>
                <p className="value mt-0.5 text-lg">
                  {panchanga.tithi.paksha === 'shukla' ? 'Shukla' : 'Krishna'}{' '}
                  {panchanga.tithi.name}
                </p>
                {showDevanagari && (
                  <p className="deva text-sm text-saffron-300/90">
                    {panchanga.tithi.paksha === 'shukla' ? 'शुक्ल' : 'कृष्ण'}{' '}
                    {tithiDeva(panchanga.tithi.indexInPaksha, panchanga.tithi.paksha)}
                  </p>
                )}
                <p className="mt-0.5 text-xs text-slate-500">{panchanga.tithi.meaning}</p>
              </div>
              <span className="chip bg-white/5 text-slate-400">{panchanga.tithi.indexInPaksha}/15</span>
            </div>
            <FractionBar fraction={panchanga.tithi.fraction} />
            <p className="text-xs text-slate-400">
              Ends {t(panchanga.tithi.endJD)}
              {toZone(panchanga.tithi.endJD, zone).day !==
              toZone(panchanga.sunriseJD, zone).day && (
                <span className="text-slate-500">
                  {' '}
                  ({toZone(panchanga.tithi.endJD, zone).toFormat('dd LLL')})
                </span>
              )}
            </p>
            {panchanga.isVriddhi && (
              <p className="text-[11px] text-amber-400/80">
                ↻ Vriddhi — this tithi also ran at yesterday’s sunrise.
              </p>
            )}
            {panchanga.isKshaya && (
              <p className="text-[11px] text-amber-400/80">
                ⚠ Kshaya — a tithi is being skipped on this day.
              </p>
            )}
          </div>

          {/* Nakshatra */}
          <div className="card space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="label">Nakshatra</span>
                <p className="value mt-0.5 text-lg">{panchanga.nakshatra.name}</p>
                {showDevanagari && (
                  <p className="deva text-sm text-saffron-300/90">{panchanga.nakshatra.deva}</p>
                )}
                <p className="mt-0.5 text-xs text-slate-500">
                  {panchanga.nakshatra.deity} · Pada {panchanga.nakshatra.pada} · {panchanga.nakshatra.nature}
                </p>
              </div>
              <span className="chip bg-white/5 text-slate-400">Pada {panchanga.nakshatra.pada}</span>
            </div>
            <FractionBar fraction={panchanga.nakshatra.fraction} tone="indigo" />
            <p className="text-xs text-slate-400">
              Ends {t(panchanga.nakshatra.endJD)} · ruled by {panchanga.nakshatra.lord}
            </p>
          </div>

          {/* Yoga */}
          <div className="card space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="label">Yoga</span>
                <p className="value mt-0.5 text-lg">{panchanga.yoga.name}</p>
                {showDevanagari && (
                  <p className="deva text-sm text-saffron-300/90">{panchanga.yoga.deva}</p>
                )}
                <p className="mt-0.5 text-xs text-slate-500">{panchanga.yoga.meaning}</p>
              </div>
              <span className="chip bg-white/5 text-slate-400">{panchanga.yoga.index}/27</span>
            </div>
            <FractionBar fraction={panchanga.yoga.fraction} tone="emerald" />
            <p className="text-xs text-slate-400">Ends {t(panchanga.yoga.endJD)}</p>
          </div>

          {/* Karana */}
          <div className="card space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="label">Karana</span>
                <p className="value mt-0.5 text-lg">{panchanga.karana.name}</p>
                {showDevanagari && (
                  <p className="deva text-sm text-saffron-300/90">{panchanga.karana.deva}</p>
                )}
                <p className="mt-0.5 text-xs text-slate-500">{panchanga.karana.meaning}</p>
              </div>
              {panchanga.karana.isVishti && (
                <QualityChip quality="inauspicious">Vishti</QualityChip>
              )}
            </div>
            <FractionBar
              fraction={
                (panchanga.karana.endJD - panchanga.sunriseJD) /
                Math.max(1e-9, panchanga.karana.endJD - panchanga.karana.startJD)
              }
              tone={panchanga.karana.isVishti ? 'rose' : 'saffron'}
            />
            <p className="text-xs text-slate-400">Ends {t(panchanga.karana.endJD)}</p>
          </div>
        </div>

        {/* The day's limb sequence */}
        <div className="card mt-2.5 p-4">
          <span className="label">Today’s sequence</span>
          <p className="mt-0.5 mb-3 text-xs text-slate-500">
            Tithis touching this sunrise-to-sunrise day. The Moon moves at a varying pace, so a
            day usually spans two tithis, occasionally one or three.
          </p>
          <div className="space-y-2">
            {panchanga.tithis.map((tithi) => (
              <div key={tithi.index} className="flex items-center gap-3 text-sm">
                <span className="w-4 shrink-0 text-center text-slate-600">
                  {tithi.indexInPaksha}
                </span>
                <span className="w-28 shrink-0 truncate text-slate-200">
                  {tithi.paksha === 'shukla' ? 'Shukla' : 'Krishna'} {tithi.name}
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {tDated(tithi.startJD)} → {tDated(tithi.endJD)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Year & season */}
      <Section title="Year & Season">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat
            label="Vikrama Samvat"
            value={panchanga.samvat.vikrama}
            sub={panchanga.samvat.sara}
          />
          <Stat label="Shaka Samvat" value={panchanga.samvat.shaka} />
          <Stat label="Kaliyuga" value={panchanga.samvat.kaliyuga} />
          <Stat
            label="Lunar month"
            value={panchanga.masa.isAdhika ? `Adhik ${panchanga.masa.amantaName}` : panchanga.masa.amantaName}
            accent={panchanga.masa.isAdhika}
            sub={panchanga.masa.isAdhika ? 'Leap month' : undefined}
          />
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat label="Ritu" value={panchanga.ritu} deva={showDevanagari ? panchanga.rituDeva : undefined} />
          <Stat label="Ayana" value={panchanga.ayana} />
          <Stat
            label="Vara"
            value={panchanga.varaName}
            deva={showDevanagari ? varaDeva(panchanga.vara) : undefined}
          />
          <Stat
            label="Rahu"
            value={`${rahuRashi.name} ${panchanga.rahu.degreeInRashi.toFixed(1)}°`}
            sub={panchanga.rahu.degreeInRashi < 20 ? 'Ascending' : 'Descending'}
          />
        </div>
      </Section>

      {/* Muhurta */}
      <Section
        title="Muhurta"
        hint="Auspicious and inauspicious windows for the day."
        action={
          <span className="text-[11px] text-slate-500">
            {panchanga.masa.amantaName} · {panchanga.nakshatra.name}
          </span>
        }
      >
        <MuhurtaTimeline panchanga={panchanga} hour12={hour12} showDevanagari={showDevanagari} />
      </Section>

      {/* Observances */}
      {(observances.length > 0 || regional.length > 0) && (
        <Section title="Also observed today">
          <div className="flex flex-wrap gap-2">
            {[...regional, ...observances].map((f) => (
              <div key={f.id} className="card px-3 py-2">
                <p className="text-sm font-medium text-slate-100">{f.name}</p>
                {showDevanagari && <p className="deva text-xs text-slate-500">{f.deva}</p>}
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  )
}
