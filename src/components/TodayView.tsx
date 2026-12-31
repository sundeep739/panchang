/**
 * The "Today" view — the full panchang for a single day.
 *
 * Laid out for the questions people actually ask, in order: what's the
 * day like, is now a good time, what's coming, and then the detail.
 */

import { useEffect, useState } from 'react'
import { Sunrise, Sunset, Moon, MoonStar, Hourglass, CircleCheck, CircleX, Sparkles, ArrowRight } from 'lucide-react'
import { rashiInfo, varaDeva, tithiDeva } from '../lib/panchanga/names'
import { useI18n } from '../i18n'
import { toZone } from '../lib/location/timezone'
import type { Panchanga } from '../lib/panchanga/types'
import { nowStatus, formatCountdown } from '../lib/panchanga/now'
import { Stat, Section, QualityChip, FractionBar, QUALITY } from './ui'
import { formatClock, formatDuration, formatISO, weekdayShort } from '../lib/date'
import type { Place } from '../state/usePreferences'
import { upcomingFestivals, type UpcomingFestival } from '../state/upcoming'
import type { AyanamsaSystem } from '../lib/astro/ayanamsa'
import { MuhurtaTimeline } from './MuhurtaTimeline'
import { MoonDial } from './MoonDial'
import { SunArc } from './SunArc'

export function TodayView({
  panchanga,
  showDevanagari,
  hour12,
  festivals,
  nowJD = null,
  date,
  place,
  ayanamsa = 'lahiri',
  onSelectDate,
}: {
  panchanga: Panchanga
  showDevanagari: boolean
  hour12: boolean
  festivals: Array<{ id: string; name: string; deva: string; note?: string; kind: string }>
  /** The current instant, when the selected date is today; null otherwise. */
  nowJD?: number | null
  date?: string
  place?: Place
  ayanamsa?: AyanamsaSystem
  onSelectDate?: (iso: string) => void
}) {
  const i18n = useI18n()
  const { t: tr, hi } = i18n
  // In Hindi the Devanagari name is the primary one, so the secondary line is redundant.
  const showDeva = showDevanagari && !hi
  const zone = panchanga.zone
  const t = (jd: number | null) => (jd === null ? '—' : i18n.num(formatClock(jd, zone, hour12)))
  const mName = (id: string, name: string, deva?: string) => i18n.muhurtaName(id, name, deva)

  const moonRashi = rashiInfo(panchanga.moonRashi)
  const sunRashi = rashiInfo(panchanga.sunRashi)
  const rahuRashi = rashiInfo(panchanga.rahu.rashi)

  const major = festivals.filter((f) => f.kind === 'major')
  const minor = festivals.filter((f) => f.kind !== 'major')

  // Times falling on another calendar day carry their date, e.g. "12:36 (31 Dec)".
  const sunriseDay = toZone(panchanga.sunriseJD, zone).toISODate()
  const tDated = (jd: number) => {
    const local = toZone(jd, zone)
    return local.toISODate() === sunriseDay
      ? t(jd)
      : `${t(jd)} (${i18n.num(local.day)} ${hi ? i18n.month(local.month) : local.toFormat('LLL')})`
  }

  const dayLength = panchanga.sunsetJD - panchanga.sunriseJD
  const nightLength = panchanga.sunriseJD + 1 - panchanga.sunsetJD
  const status = nowJD !== null ? nowStatus(panchanga, nowJD) : null

  // The upcoming-festival scan costs tens of ms per day; run it after first paint.
  const [upcoming, setUpcoming] = useState<UpcomingFestival[] | null>(null)
  useEffect(() => {
    if (!date || !place) return
    setUpcoming(null)
    const id = window.setTimeout(() => setUpcoming(upcomingFestivals(date, place, ayanamsa)), 30)
    return () => window.clearTimeout(id)
  }, [date, place, ayanamsa])

  const paksha = i18n.paksha(panchanga.tithi.paksha)
  const tithiTitle = hi
    ? `${paksha} ${tithiDeva(panchanga.tithi.indexInPaksha, panchanga.tithi.paksha)}`
    : `${paksha} ${panchanga.tithi.name}`
  const nakshatraName = hi ? panchanga.nakshatra.deva : panchanga.nakshatra.name
  const yogaName = hi ? panchanga.yoga.deva : panchanga.yoga.name
  const karanaName = hi ? panchanga.karana.deva : panchanga.karana.name
  const masaName = i18n.masa(panchanga.masa.name)

  return (
    <div className="space-y-8">
      {/* Festival banner */}
      {major.length > 0 && (
        <div className="animate-fade-up relative overflow-hidden rounded-3xl bg-gradient-to-br from-saffron-500 via-saffron-600 to-kumkum-600 p-5 text-white shadow-lift">
          <div className="pointer-events-none absolute -right-6 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
            <Sparkles className="h-3.5 w-3.5" /> {tr('festivalToday')}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">
            {major.map((f) => i18n.festivalName(f.name, f.deva)).join(' · ')}
          </h2>
          {showDeva && (
            <p className="deva text-base text-white/85">{major.map((f) => f.deva).join(' · ')}</p>
          )}
          {major.find((f) => f.note) && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85">
              {(() => {
                const f = major.find((x) => x.note)
                return f ? i18n.festivalNote(f.id, f.note) : null
              })()}
            </p>
          )}
        </div>
      )}

      {/* Overview: the day at a glance */}
      <div className="card animate-fade-up overflow-hidden">
        <div className="grid gap-0 md:grid-cols-[1.15fr_1fr]">
          <div className="border-b border-line p-5 md:border-b-0 md:border-r">
            <p className="label">{panchanga.masa.isAdhika ? tr('adhik') : ''}{masaName} · {paksha} {tr('pakshaWord')}</p>
            <h2 className="heading mt-1 text-3xl sm:text-4xl">
              {tithiTitle}
            </h2>
            {showDeva && (
              <p className="deva text-lg text-saffron-700">
                {panchanga.tithi.paksha === 'shukla' ? 'शुक्ल' : 'कृष्ण'}{' '}
                {tithiDeva(panchanga.tithi.indexInPaksha, panchanga.tithi.paksha)}
              </p>
            )}
            <p className="mt-2 text-sm text-ink-soft">
              {hi ? `${panchanga.nakshatra.deva} ${tr('nakshatraWord')} · ${varaDeva(panchanga.vara)}` : `${panchanga.nakshatra.name} ${tr('nakshatraWord')} · ${panchanga.varaName}`}
              {showDeva && <span className="deva text-ink-muted"> · {varaDeva(panchanga.vara)}</span>}
            </p>

            <div className="mt-4">
              <SunArc
                sunriseJD={panchanga.sunriseJD}
                sunsetJD={panchanga.sunsetJD}
                nowJD={nowJD}
                zone={zone}
                hour12={hour12}
              />
            </div>
            <div className="mt-1 flex justify-between text-xs text-ink-muted">
              <span>{tr('day')} {formatDuration(dayLength, i18n)}</span>
              <span>{tr('night')} {formatDuration(nightLength, i18n)}</span>
            </div>
          </div>

          <div className="flex flex-col">
            {/* Right now */}
            {status && status.inDay ? (
              <div className="border-b border-line p-5">
                <p className="label flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-saffron-500 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-saffron-600" />
                  </span>
                  {tr('rightNow')} · {t(nowJD)}
                </p>
                <div className="mt-2.5 space-y-2">
                  {status.active.length === 0 ? (
                    <p className="text-sm text-ink-soft">{tr('noSpecialWindow')}</p>
                  ) : (
                    status.active.map((w) => (
                      <div key={w.id} className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${QUALITY[w.quality].soft}`}>
                        <span className={`flex items-center gap-2 text-sm font-semibold ${QUALITY[w.quality].text}`}>
                          {w.quality === 'inauspicious' ? <CircleX className="h-4 w-4" /> : <CircleCheck className="h-4 w-4" />}
                          {mName(w.id, w.name, w.deva)}
                        </span>
                        <span className="text-xs tabular-nums text-ink-muted">{tr('ends', { time: t(w.endJD) })}</span>
                      </div>
                    ))
                  )}
                  {status.nextAuspicious && (
                    <NextRow
                      tone="auspicious"
                      label={tr('nextGood')}
                      name={mName(status.nextAuspicious.id, status.nextAuspicious.name, status.nextAuspicious.deva)}
                      when={`${t(status.nextAuspicious.startJD)} · ${i18n.countdown(formatCountdown(nowJD!, status.nextAuspicious.startJD))}`}
                    />
                  )}
                  {status.nextInauspicious && (
                    <NextRow
                      tone="inauspicious"
                      label={tr('nextAvoid')}
                      name={mName(status.nextInauspicious.id, status.nextInauspicious.name, status.nextInauspicious.deva)}
                      when={`${t(status.nextInauspicious.startJD)} · ${i18n.countdown(formatCountdown(nowJD!, status.nextInauspicious.startJD))}`}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="border-b border-line p-5">
                <p className="label">{tr('avoidToday')}</p>
                <div className="mt-2.5 space-y-2">
                  {panchanga.muhurta
                    .filter((w) => w.quality === 'inauspicious')
                    .map((w) => (
                      <div key={w.id} className="flex items-center justify-between gap-2 text-sm">
                        <span className="flex items-center gap-2 font-medium text-kumkum-700">
                          <CircleX className="h-4 w-4" /> {mName(w.id, w.name, w.deva)}
                        </span>
                        <span className="tabular-nums text-ink-muted">{t(w.startJD)}–{t(w.endJD)}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Sun & Moon */}
            <div className="grid flex-1 grid-cols-2 gap-px bg-line">
              <RiseSet icon={<Sunrise className="h-4 w-4 text-saffron-600" />} label={tr('sunrise')} value={t(panchanga.sunriseJD)} />
              <RiseSet icon={<Sunset className="h-4 w-4 text-kumkum-500" />} label={tr('sunset')} value={t(panchanga.sunsetJD)} />
              <RiseSet icon={<Moon className="h-4 w-4 text-night-500" />} label={tr('moonrise')} value={panchanga.moonriseJD === null ? '—' : tDated(panchanga.moonriseJD)} />
              <RiseSet icon={<MoonStar className="h-4 w-4 text-night-500" />} label={tr('moonset')} value={panchanga.moonsetJD === null ? '—' : tDated(panchanga.moonsetJD)} />
            </div>
            <div className="flex items-center gap-4 border-t border-line p-4">
              <MoonDial
                illumination={panchanga.moonPhase.illumination}
                ageDays={panchanga.moonPhase.ageDays}
                size={52}
                label={i18n.moonPhase(panchanga.moonPhase.name)}
              />
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-ink">{i18n.moonPhase(panchanga.moonPhase.name)}</p>
                <p className="text-xs text-ink-muted">
                  {tr('lit', { pct: Math.round(panchanga.moonPhase.illumination * 100) })} ·{' '}
                  {tr('moonIn', { sign: hi ? moonRashi.deva : moonRashi.name })}
                  {showDeva && <span className="deva"> ({moonRashi.deva})</span>} ·{' '}
                  {tr('sunIn', { sign: hi ? sunRashi.deva : sunRashi.name })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Coming up */}
      {date && place && (
        <Section title={tr('comingUp')} hint={tr('comingUpHint')}>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
            {upcoming === null
              ? Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="card h-[104px] w-44 shrink-0 animate-soft-pulse sm:w-auto" />
                ))
              : upcoming.length === 0
                ? <p className="text-sm text-ink-muted">{tr('noMajorFestival')}</p>
                : upcoming.map((f) => (
                    <button
                      key={`${f.iso}-${f.id}`}
                      type="button"
                      onClick={() => onSelectDate?.(f.iso)}
                      className="card card-hover group w-44 shrink-0 snap-start p-3.5 text-left sm:w-auto"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-saffron-700">
                        {f.daysAway === 1 ? tr('tomorrow') : tr('inDays', { n: f.daysAway })}
                      </p>
                      <p className="mt-1 line-clamp-2 font-semibold leading-snug text-ink">{i18n.festivalName(f.name, f.deva)}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                        {weekdayShort(f.iso, i18n)}, {formatISO(f.iso, 'short', i18n)}
                        <ArrowRight className="h-3 w-3 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </p>
                    </button>
                  ))}
          </div>
        </Section>
      )}

      {/* The five limbs */}
      <Section title={tr('fiveLimbs')} hint={tr('fiveLimbsHint')}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <LimbCard
            tone="saffron"
            label={tr('tithi')}
            name={tithiTitle}
            deva={
              showDeva
                ? `${panchanga.tithi.paksha === 'shukla' ? 'शुक्ल' : 'कृष्ण'} ${tithiDeva(panchanga.tithi.indexInPaksha, panchanga.tithi.paksha)}`
                : undefined
            }
            meaning={i18n.meaning(panchanga.tithi.meaning)}
            badge={`${i18n.num(panchanga.tithi.indexInPaksha)}/${i18n.num(15)}`}
            endsLabel={tr('limbEnds')}
            fraction={panchanga.tithi.fraction}
            ends={tDated(panchanga.tithi.endJD)}
            extra={
              panchanga.isVriddhi
                ? tr('vriddhi')
                : panchanga.isKshaya
                  ? tr('kshaya')
                  : undefined
            }
          />
          <LimbCard
            tone="indigo"
            label={tr('nakshatra')}
            name={nakshatraName}
            deva={showDeva ? panchanga.nakshatra.deva : undefined}
            meaning={`${i18n.deity(panchanga.nakshatra.deity)} · ${tr('ruledBy', { lord: i18n.planet(panchanga.nakshatra.lord) })}`}
            badge={tr('pada', { n: panchanga.nakshatra.pada })}
            endsLabel={tr('limbEnds')}
            fraction={panchanga.nakshatra.fraction}
            ends={tDated(panchanga.nakshatra.endJD)}
          />
          <LimbCard
            tone="emerald"
            label={tr('yoga')}
            name={yogaName}
            deva={showDeva ? panchanga.yoga.deva : undefined}
            meaning={i18n.meaning(panchanga.yoga.meaning)}
            badge={`${i18n.num(panchanga.yoga.index)}/${i18n.num(27)}`}
            endsLabel={tr('limbEnds')}
            fraction={panchanga.yoga.fraction}
            ends={tDated(panchanga.yoga.endJD)}
          />
          <LimbCard
            tone={panchanga.karana.isVishti ? 'rose' : 'amber'}
            label={tr('karana')}
            name={karanaName}
            deva={showDeva ? panchanga.karana.deva : undefined}
            meaning={i18n.meaning(panchanga.karana.meaning)}
            badge={panchanga.karana.isVishti ? (hi ? 'भद्रा' : 'Bhadra') : undefined}
            endsLabel={tr('limbEnds')}
            fraction={
              (panchanga.sunriseJD - panchanga.karana.startJD) /
              Math.max(1e-9, panchanga.karana.endJD - panchanga.karana.startJD)
            }
            ends={tDated(panchanga.karana.endJD)}
          />
        </div>

        <div className="card mt-3 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="label">{tr('tithisThroughDay')}</span>
            <span className="text-xs text-ink-muted">{tr('sunriseToSunrise')}</span>
          </div>
          <ol className="mt-3 space-y-2">
            {panchanga.tithis.map((tithi) => (
              <li key={tithi.index} className="flex items-center gap-3 text-sm">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    tithi.paksha === 'shukla' ? 'bg-saffron-100 text-saffron-800' : 'bg-night-50 text-night-700'
                  }`}
                >
                  {i18n.num(tithi.indexInPaksha)}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium text-ink">
                  {i18n.paksha(tithi.paksha)} {hi ? tithiDeva(tithi.indexInPaksha, tithi.paksha) : tithi.name}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-ink-muted">
                  {tDated(tithi.startJD)} → {tDated(tithi.endJD)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Muhurta */}
      <Section title={tr('muhurtaSection')} hint={tr('muhurtaHint')}>
        <MuhurtaTimeline panchanga={panchanga} hour12={hour12} showDevanagari={showDevanagari} nowJD={nowJD} />
      </Section>

      {/* Also observed */}
      {minor.length > 0 && (
        <Section title={tr('alsoObserved')}>
          <div className="flex flex-wrap gap-2">
            {minor.map((f) => (
              <div key={f.id} className="chip bg-white py-1.5 text-sm text-ink shadow-soft ring-1 ring-line">
                {i18n.festivalName(f.name, f.deva)}
                {showDeva && <span className="deva text-xs text-ink-muted">{f.deva}</span>}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Year & season */}
      <Section title={tr('yearSeason')}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={tr('vikramaSamvat')} value={i18n.num(panchanga.samvat.vikrama)} sub={i18n.sara(panchanga.samvat.sara)} />
          <Stat label={tr('shakaSamvat')} value={i18n.num(panchanga.samvat.shaka)} />
          <Stat label={tr('kaliyuga')} value={i18n.num(panchanga.samvat.kaliyuga)} />
          <Stat
            label={tr('lunarMonth')}
            value={panchanga.masa.isAdhika ? `${tr('adhik')}${i18n.masa(panchanga.masa.amantaName)}` : i18n.masa(panchanga.masa.amantaName)}
            accent={panchanga.masa.isAdhika}
            sub={panchanga.masa.isAdhika ? tr('leapMonth') : tr('amanta')}
          />
          <Stat label={tr('ritu')} value={hi ? panchanga.rituDeva : panchanga.ritu} deva={showDeva ? panchanga.rituDeva : undefined} />
          <Stat label={tr('ayana')} value={i18n.ayana(panchanga.ayana)} />
          <Stat label={tr('vara')} value={hi ? varaDeva(panchanga.vara) : panchanga.varaName} deva={showDeva ? varaDeva(panchanga.vara) : undefined} />
          <Stat
            label={tr('rahu')}
            value={`${hi ? rahuRashi.deva : rahuRashi.name} ${i18n.num(panchanga.rahu.degreeInRashi.toFixed(1))}°`}
            icon={<Hourglass className="h-3 w-3" />}
          />
        </div>
      </Section>
    </div>
  )
}

function NextRow({
  tone,
  label,
  name,
  when,
}: {
  tone: 'auspicious' | 'inauspicious'
  label: string
  name: string
  when: string
}) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span className="min-w-0">
        <span className="block text-[11px] text-ink-muted">{label}</span>
        <span className={`flex items-center gap-1.5 font-semibold ${QUALITY[tone].text}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${QUALITY[tone].dot}`} />
          {name}
        </span>
      </span>
      <span className="shrink-0 text-right text-xs tabular-nums text-ink-muted">{when}</span>
    </div>
  )
}

function RiseSet({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 bg-white/90 px-4 py-3">
      {icon}
      <span className="min-w-0">
        <span className="block text-[11px] text-ink-muted">{label}</span>
        <span className="block font-semibold tabular-nums text-ink">{value}</span>
      </span>
    </div>
  )
}

const LIMB_TONE = {
  saffron: { edge: 'before:bg-saffron-500', bar: 'saffron', name: 'text-ink', deva: 'text-saffron-700' },
  indigo: { edge: 'before:bg-night-500', bar: 'indigo', name: 'text-ink', deva: 'text-night-600' },
  emerald: { edge: 'before:bg-emerald-500', bar: 'emerald', name: 'text-ink', deva: 'text-emerald-700' },
  amber: { edge: 'before:bg-amber-500', bar: 'saffron', name: 'text-ink', deva: 'text-amber-700' },
  rose: { edge: 'before:bg-kumkum-500', bar: 'rose', name: 'text-kumkum-700', deva: 'text-kumkum-600' },
} as const

function LimbCard({
  tone,
  label,
  name,
  deva,
  meaning,
  badge,
  fraction,
  ends,
  extra,
  endsLabel,
}: {
  tone: keyof typeof LIMB_TONE
  label: string
  name: string
  deva?: string
  meaning: string
  badge?: string
  fraction: number
  ends: string
  extra?: string
  endsLabel: string
}) {
  const s = LIMB_TONE[tone]
  return (
    <div
      className={`card relative flex flex-col gap-3 overflow-hidden p-4 pl-5 before:absolute before:inset-y-0 before:left-0 before:w-1 ${s.edge}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="label">{label}</span>
        {badge &&
          (tone === 'rose' ? (
            <QualityChip quality="inauspicious">{badge}</QualityChip>
          ) : (
            <span className="chip bg-paper-deep px-2 py-0.5 text-[11px] text-ink-soft">{badge}</span>
          ))}
      </div>
      <div className="-mt-1.5">
        <p className={`text-lg font-semibold leading-tight ${s.name}`}>{name}</p>
        {deva && <p className={`deva text-sm ${s.deva}`}>{deva}</p>}
        <p className="mt-0.5 text-xs text-ink-muted">{meaning}</p>
      </div>
      <div className="mt-auto space-y-1.5">
        <FractionBar fraction={fraction} tone={s.bar} />
        <p className="text-xs text-ink-soft">
          {endsLabel} <span className="font-semibold tabular-nums text-ink">{ends}</span>
        </p>
        {extra && <p className="text-[11px] text-amber-700">{extra}</p>}
      </div>
    </div>
  )
}
