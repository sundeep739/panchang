# Panchang

A precise Hindu almanac (pañcāṅga) and muhurat calculator that works for
**any place on Earth**. Every value is computed astronomically from the
positions of the Sun and the Moon — nothing is looked up in a table.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 325 tests
npm run build    # static bundle in dist/
```

## Documentation

- [User guide](docs/user-guide.md) — every screen and how to use it.
- [Muhurta rules](docs/muhurta-rules.md) — exactly what the finder and year planner check.
- [Accuracy and validation](docs/accuracy.md) — what was compared against published panchangs, and the limits.
- [Development guide](docs/development.md) — layout, adding rules, testing, deploying.

## What it does

| | |
|---|---|
| **The five limbs** | Tithi, nakshatra, yoga, karana and vara — each reported as it stands at sunrise, with the exact moment it changes. |
| **Right now** | What's active at this moment, and a countdown to the next good and bad windows. |
| **Rise & set** | Sunrise, sunset, moonrise, moonset, a sun arc for the day, and the full day's tithi sequence. |
| **Muhurta** | Rahu Kaal, Yamaganda, Gulika Kaal, Brahma Muhurta, Abhijit Muhurta, Vijaya Muhurta, Godhuli Muhurta, Pratah/Sayahna Sandhya and Nishita Kaal. |
| **Muhurta finder** | Rank the coming days for a given activity — wedding, business, travel, buying a vehicle, laying a foundation, sowing, and more — with the best clock-time windows by rising sign (lagna) and a "why this score" breakdown. |
| **Birth nakshatra & moon sign** | Enter date, time and place of birth to find the janma nakshatra (with pada) and rashi, then use them for tara bala and chandra bala. Warns when the birth time is close to a boundary. |
| **Year planner** | A colour-coded grid of every day of the year for an activity, for long-term planning. Weddings honour Kharmas, Chaturmas, Guru/Shukra asta and the classical nakshatra and yoga rules. |
| **Festivals** | ~50 festivals, each computed from the classical rule it is stated in, plus the monthly observances (amavasya, purnima, ekadashi, pradosh vrat…). |
| **Calendar** | A month grid with tithi, nakshatra and festival markers, and a full year of festivals. |
| **Extras** | Moon phase dial, Rahu's position, samvat year systems, Ritu/Ayana, Adhik Masa detection, print/PDF, shareable URLs. |

## Accuracy

The engine is checked against **published panchang values**, including the
Government of India's Rashtriya Panchang, for New Delhi, Mumbai, Kolkata, Chennai,
Bengaluru, Thiruvananthapuram, Ujjain, Varanasi, London, New York,
Toronto, Dubai, Singapore, Sydney and more.

- **Sunrise / sunset** — within 45 seconds of the published value, across
  17 cities and 6 continents. (Published times are rounded to the whole minute,
  so up to 30 s of that is rounding rather than error.)
- **Tithi, nakshatra, yoga and karana end times** — within 2 minutes.
  This is the accuracy floor set by the Moon's ephemeris, not a looseness
  in the implementation.

- **Wedding days** — compared day by day with a published 2027 marriage
  calendar for New Delhi: **350 of 365 days agree** (95.9%). Only weddings are
  calibrated this way; see [Accuracy and validation](docs/accuracy.md).

The sources and conventions:

- **Ephemeris** — [astronomy-engine](https://github.com/cosinekitty/astronomy)
  (MIT). The apparent ecliptic longitudes of the Sun and Moon agree with
  the Swiss Ephemeris to within a few arcseconds across 1900–2100.
- **Ayanamsa** — Lahiri (Chitra-paksha), 23.85709° at J2000, the value
  adopted by India's Calendar Reform Committee and used by the Indian
  Astronomical Ephemeris and the Rashtriya Panchang. The annual
  precession is the IAU-2006 figure of 50.29″. Raman, KP, Fagan/Bradley
  and a raw tropical mode are selectable in Settings.
- **Sunrise / sunset** — modelled with atmospheric refraction (~34′) and
  the solar semi-diameter (~16′), an apparent horizon of ~0°50′ below the
  true horizon, matching published Indian almanacs and the Rashtriya Panchang.
- **Festivals** — rule-based, following the classical rule *types* in
  Dharmasindhu and Nirnaya Sindhu. The rule that decides the **day** is
  not always the sunrise tithi: Diwali, for example, is anchored to the
  evening (Pradosha), so on some years the sunrise tithi that day is
  Chaturdashi. The tiebreaker engine handles that, along with the
  Bhadra-Kaal exclusion, the Shravana-nakshatra preference for
  Vijayadashami, and the sunrise fallback for short-tithi years.

### Known limits

- The Moon's position is good to about an arcminute, which is what sets the
  two-minute end-time tolerance.
- A body within a fraction of a degree of a nakshatra or rashi cusp could
  be labelled either way; the ayanamsa debate changes labels, not times.
- Muhurta rankings follow one school's reckoning (*Dharmasindhu*) and
  only weddings are calibrated against a published calendar. Treat results as
  a shortlist and have a pandit confirm major dates.
- The 1983 Kshaya Masa — the one dropped lunar month in 1950–2100 — is not
  specially handled, so its Magha festivals are absent.

## How it works

The whole app rests on one idea: **the Hindu day runs sunrise to
sunrise**, and every limb of the panchanga is reported as it stands at
that sunrise.

```
λ☉, λ☽  ──▶  λ☽ − λ☉  ──▶  tithi index  ──▶  tithi end time
   │            │
   │            └── a difference, so the ayanamsa cancels: tithi and
   │                karana are independent of the ayanamsa choice
   │
   ├──▶  λ☽ − ayanamsa  ──▶  nakshatra
   ├──▶  λ☉ + λ☽ − 2×ayanamsa  ──▶  yoga
   └──▶  λ☉ − ayanamsa  ──▶  rashi, masa, sankranti
```

End times are found by **bracketed bisection** on the underlying angle
(solved to within 1 ms), because there is no closed form and bisection
cannot diverge. The angles are unwrapped before solving, so a value
crossing 0°/360° does not break the search.

## Architecture

```
src/
  lib/
    astro/          Julian day, ayanamsa, ephemeris, rise/set, bisection
    location/       IANA timezone resolution, city database
    panchanga/
      tithi.ts      nakshatra.ts  yoga.ts  karana.ts
      masa.ts       samvat, ritu, ayana, adhika/kshaya detection
      birth.ts      birth nakshatra and moon sign from a birth time
      muhurta.ts    the auspicious and inauspicious windows
      rahu.ts       the lunar nodes
      election.ts   muhurta rules, scoring and lagna windows
      yearPlan.ts   day classification for the year planner
      moon-phase.ts
      compute.ts    assembles the full panchang
      festivals/    the rules and the tiebreaker engine
  components/       React UI
  state/            preferences, URL sync
```

Everything runs in the browser, and fonts are bundled with the app, so no
requests go to third parties and nothing about you leaves the device. The
current date and place are reflected in the URL so a view can be shared.
The app installs as a PWA and works offline after the first visit.

## Testing

```bash
npm test
```

- `published-validation.test.ts` — 184 assertions against published values.
- `panchanga.test.ts` — the invariants (a tithi is 20–26 h, a nakshatra
  0.9–2.2 d, limb indices advance by exactly one across a boundary, the
  tithi is invariant under the ayanamsa).
- `edge-cases.test.ts` — polar day and night, the Southern Hemisphere,
  year boundaries, DST transitions.
- `published-spread.test.ts`, `reference-validation.test.ts` — ten more dates across the
  year, and one date against the Rashtriya Panchang.
- `vivah-year.test.ts` — a full year of wedding days against a published calendar.
- `birth.test.ts` — birth nakshatra and moon sign.
- `election.test.ts`, `seasonal.test.ts`, `yearPlan.test.ts` — the muhurta rules.
- `festivals.test.ts` — festival dates against published panchangs.
- `app.smoke.test.tsx` — renders every view.

## Deploying

The build is a static site with relative paths, so `dist/` can be served from
any host or sub-path.

- **GitHub Pages** — push to `main`; `.github/workflows/deploy.yml` tests,
  builds and deploys. Enable it once under *Settings → Pages → Source:
  GitHub Actions*.
- **Elsewhere** (Netlify, Cloudflare Pages, Vercel) — build command
  `npm run build`, output directory `dist`.

Set `VITE_SITE_URL` (absolute, with a trailing slash) at build time so the
link-preview image resolves; the Pages workflow does this automatically.

## Licence

[MIT](LICENSE) for this implementation. The astronomical algorithms follow the
standard published methods; the naming tables are traditional and
unprotectable.
