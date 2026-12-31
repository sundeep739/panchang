# Accuracy and validation

What has been checked, against what, and how well the results agree.

## Reference sources

| Source | Used for |
|---|---|
| [Drik Panchang](https://www.drikpanchang.com) | Daily panchang values for many cities and dates; the published 2027 marriage calendar for New Delhi. |
| [Rashtriya Panchang (IMD)](https://packolkata.imd.gov.in/panchang/en) | Government of India reference. Its site serves only the current day, so it is checked for one date. |
| Prokerala | Extra daily values in the original fixture set. |

## Daily panchang

The engine computes everything from the Sun's and Moon's positions
([`astronomy-engine`](https://github.com/cosinekitty/astronomy)) with the Lahiri
ayanamsa.

| Check | Result |
|---|---|
| Sunrise and sunset | Within 2 minutes of Drik across the spread-of-the-year set, and within 45 seconds across 17 cities in the original set. |
| Tithi, nakshatra, yoga and karana names | Match at sunrise on every checked date. |
| Limb end times | Within 3 minutes of Drik, and within 2 minutes in the original city set. |

The 2 to 3 minute floor is the Moon's ephemeris precision plus the fact that
published almanacs round to the minute.

### Test files

| File | What it covers |
|---|---|
| `drik-validation.test.ts` | 184 assertions against published values for many cities. |
| `drik-spread.test.ts` | 10 dates across the seasons from March 2026 to May 2027, New Delhi. |
| `imd-validation.test.ts` | 31 December 2026 against the Rashtriya Panchang. |

On the IMD check, the tithi, nakshatra, yoga and karana all agree to within a
minute. IMD's page quotes Kolkata-based sunrise and sunset, so those two values are
not compared with Delhi.

## Wedding days

The wedding finder was compared day by day with Drik's published 2027 marriage
calendar for New Delhi (365 days).

| Measure | Result |
|---|---|
| Days where open or avoid matches Drik | 350 of 365 (95.9%) |
| Days Drik opens that the app also opens | 93 of 96 |
| Days the app opens that Drik avoids | 12 |

The 15 differing days sit on limb boundaries a few minutes either side. This
agreement is locked in by `vivah-year.test.ts`.

Getting here changed the rules. The first version agreed on only 69% of days
because it lacked Chaturmas and the Sun-in-Kanya bar, treated weekdays and Rikta
tithis as hard blocks, and read nakshatra only at sunrise. See
[Muhurta rules](muhurta-rules.md).

## Known limits

- **One reference school.** Drik follows the *Dharmasindhu* and *Muhurta
  Chintamani* reckoning. Other traditions differ, and the app will too.
- **Only marriage is calibrated.** Business, travel, study, property and the other
  activities use classical rules but have not been compared with a published
  calendar.
- **Mostly New Delhi.** Wedding days were checked for Delhi only. Daily panchang
  values were checked for many cities.
- **Asta thresholds.** Venus is treated as combust within 8° and Jupiter within 11°
  of the Sun. These were tuned to Drik's published start and end dates and
  traditions vary.
- **Cusp labels.** A body very close to a nakshatra or rashi boundary could be
  labelled either way, and the choice of ayanamsa moves such labels.
- **Kshaya masa.** The 1983 dropped lunar month is not specially handled.

## Re-running the checks

```bash
npm test
```

To add a new reference date, transcribe the values from the source into the
fixture table in `drik-spread.test.ts` and note the source and location. Times
after midnight are written as `24:xx`, `25:xx` and so on.
