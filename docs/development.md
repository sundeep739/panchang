# Development guide

For anyone changing the code.

## Setup

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit, validation and smoke tests
npm run typecheck  # TypeScript only
npm run build      # type-check, then a static bundle in dist/
```

Requires Node 18 or newer. There is no backend and no environment configuration
needed for development.

## Stack

React 18, TypeScript, Vite, Tailwind CSS and Vitest. Astronomy comes from
[`astronomy-engine`](https://github.com/cosinekitty/astronomy), dates from Luxon,
timezones from `tz-lookup`, and the PWA from `vite-plugin-pwa`.

## Project layout

```
src/
  lib/
    astro/            Julian day, ayanamsa, ephemeris, sunrise, ascendant
    location/         Timezone resolution and the city list
    date.ts           ISO-date helpers and clock formatting (no React)
    cache.ts          Size-capped Map helper used by the caches
    panchanga/
      compute.ts      Assembles one day's panchang (cached)
      tithi.ts  nakshatra.ts  yoga.ts  karana.ts  masa.ts  rahu.ts  moon-phase.ts
      muhurta.ts      The daily auspicious and inauspicious windows
      election.ts     Muhurta rules, scoring and lagna windows
      yearPlan.ts     Day classification for the Whole year view
      festivals/      Festival rules and the tiebreaker engine
  components/         React UI (one file per screen or widget)
  state/              Preferences (validated), URL sync, "now" clock, chunked scans
  i18n/               English and Hindi strings and name tables
```

## How a day is computed

`computePanchangaCached(input)` in `compute.ts` is the single entry point. Given a
date, place, timezone and ayanamsa it returns sunrise and sunset, the tithi,
nakshatra, yoga and karana (each with start and end times), the lunar month, samvat
years, ritu, ayana and the muhurta windows.

- Results are memoised, so repeated calls for the same inputs are free.
- Limb end times come from bracketed bisection on the underlying angle
  (`panchanga/angular.ts`).
- The Hindu day runs sunrise to sunrise; limbs are read at sunrise.

## The muhurta engine

`election.ts` exports:

| Function | Purpose |
|---|---|
| `panchangaShuddhi(activity, jd, vara, system)` | Scores the five limbs at one instant. |
| `seasonalProhibitions(activity, jd, system, p)` | Kharmas, asta, Sun in Kanya and Chaturmas. |
| `assessDay(activity, p, system, birth?)` | Whole-day verdict. Marriage takes a stricter whole-day path. |
| `lagnaShuddhi(...)` | Rising-sign checks at a clock time. |
| `bestSlots(...)` | Ranked clock-time windows for a day. |

Every rule returns a `Finding { key, weight, block?, vars? }`. The UI turns each
`key` into a sentence through `FINDING_STRING` in `MuhuratFinder.tsx` and the
strings table. See [Muhurta rules](muhurta-rules.md) for what each rule means.

### Adding a rule

1. Add a key to `FindingKey` in `election.ts` and emit a `Finding` where the rule
   applies. Set `block: true` for a hard exclusion.
2. Add an English and Hindi string to `i18n/strings.ts`.
3. Map the key in `FINDING_STRING` (`MuhuratFinder.tsx`). If it can block a day,
   also map it in `BLOCK_REASON` (`YearPlanner.tsx`) and add a `planBy…` string.
4. Add a test, and re-run the wedding comparison if the rule touches marriage.

TypeScript will flag a missing mapping, because both tables are typed against
`FindingKey`.

### Adding an activity

Add an entry to `ACTIVITY_RULES` in `election.ts` and to the `ACTIVITIES` list in
`MuhuratFinder.tsx`, with its English and Hindi labels and note.

## The year planner

`planMonth()` in `yearPlan.ts` classifies each day of a month. `YearPlanner.tsx`
computes the twelve months one at a time, yielding between months so the page stays
responsive. Marriage uses cheap index lookups (`nakshatraIndexAt`, `yogaIndexAt`,
`karanaPositionAt`) for its whole-day scan, which is why a year takes seconds and
not minutes. Keep that in mind before calling `panchangaShuddhi` in a tight loop,
because it builds full limb spans and is far slower.

## Internationalisation

All user-facing text lives in `i18n/strings.ts` as `[english, hindi]` pairs, keyed
by name. `StringKey` is derived from that table, so a missing key is a compile
error. Names of nakshatras, rashis and so on are in `lib/panchanga/names.ts` and
`i18n/data.ts`.

## Testing

| File | Covers |
|---|---|
| `published-validation.test.ts` | Published values for many cities. |
| `published-spread.test.ts` | Ten dates across the year, New Delhi. |
| `reference-validation.test.ts` | One date against the Rashtriya Panchang. |
| `vivah-year.test.ts` | A year of wedding days against a published calendar. |
| `birth.test.ts` | Birth nakshatra and moon sign. |
| `election.test.ts`, `seasonal.test.ts`, `yearPlan.test.ts` | Muhurta logic. |
| `panchanga.test.ts`, `edge-cases.test.ts`, `now.test.ts` | Invariants, polar and DST edge cases, the "now" view. |
| `festivals.test.ts` | Festival dates against published panchangs. |
| `app.smoke.test.tsx` | Every view renders, in both languages. |

The full suite takes a minute or two, mostly in the year and smoke tests. Run one
file with `npx vitest run src/lib/panchanga/election.test.ts`.

## Deploying

The build is a static site with relative paths, so `dist/` works on any host or
sub-path.

- **GitHub Pages**: push to `main`. `.github/workflows/deploy.yml` tests, builds
  and deploys. Enable it once under *Settings, Pages, Source: GitHub Actions*.
- **Other hosts**: build command `npm run build`, output directory `dist`.

Set `VITE_SITE_URL` (absolute, with a trailing slash) at build time so the
link-preview image resolves. The Pages workflow does this automatically.
