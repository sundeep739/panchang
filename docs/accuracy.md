# Accuracy and validation

What has been checked, against what, and how well the results agree.

## Reference sources

| Source | Used for |
|---|---|
| Published daily panchangs | Daily panchang values for many cities and dates, and a published 2027 marriage calendar for New Delhi. |
| Rashtriya Panchang (Government of India) | Official reference. It serves only the current day, so it is checked for one date. |

## Daily panchang

The engine computes everything from the Sun's and Moon's positions
([`astronomy-engine`](https://github.com/cosinekitty/astronomy)) with the Lahiri
ayanamsa.

| Check | Result |
|---|---|
| Sunrise and sunset | Within 2 minutes of the published value across the spread-of-the-year set, and within 45 seconds across 17 cities in the original set. |
| Tithi, nakshatra, yoga and karana names | Match at sunrise on every checked date. |
| Limb end times | Within 3 minutes of the published value, and within 2 minutes in the original city set. |

The 2 to 3 minute floor is the Moon's ephemeris precision plus the fact that
published almanacs round to the minute.

### Test files

| File | What it covers |
|---|---|
| `published-validation.test.ts` | 184 assertions against published values for many cities. |
| `published-spread.test.ts` | 10 dates across the seasons from March 2026 to May 2027, New Delhi. |
| `reference-validation.test.ts` | 31 December 2026 against the Rashtriya Panchang. |
| `birth.test.ts` | Birth nakshatra and moon sign agree with the nakshatra engine. |

On the Rashtriya Panchang check, the tithi, nakshatra, yoga and karana all agree to
within a minute. Its page quotes Kolkata-based sunrise and sunset, so those two
values are not compared with Delhi.

## Wedding days

The wedding finder was compared day by day with a published 2027 marriage
calendar for New Delhi (365 days).

| Measure | Result |
|---|---|
| Days where open or avoid matches the calendar | 350 of 365 (95.9%) |
| Days the calendar opens that the app also opens | 93 of 96 |
| Days the app opens that the calendar avoids | 12 |

The 15 differing days sit on limb boundaries a few minutes either side. This
agreement is locked in by `vivah-year.test.ts`.

Getting here changed the rules. The first version agreed on only 69% of days
because it lacked Chaturmas and the Sun-in-Kanya bar, treated weekdays and Rikta
tithis as hard blocks, and read nakshatra only at sunrise. See
[Muhurta rules](muhurta-rules.md).

## Known limits

- **One reference school.** The app follows the *Dharmasindhu* and *Muhurta
  Chintamani* reckoning. Other traditions differ, and the app will too.
- **Only marriage is calibrated.** Business, travel, study, property and the other
  activities use classical rules but have not been compared with a published
  calendar.
- **Mostly New Delhi.** Wedding days were checked for Delhi only. Daily panchang
  values were checked for many cities.
- **Asta thresholds.** Venus is treated as combust within 8° and Jupiter within 11°
  of the Sun. These were tuned to a published calendar's start and end dates and
  traditions vary.
- **Birth details.** The birth nakshatra and moon sign are exact for the time you
  give, but the Moon crosses a nakshatra roughly every day, so a birth time that is
  a few minutes off can change the result near a boundary. The form warns when the
  time is within 30 minutes of one. The place only sets the time zone.
- **Cusp labels.** A body very close to a nakshatra or rashi boundary could be
  labelled either way, and the choice of ayanamsa moves such labels.
- **Kshaya masa.** The 1983 dropped lunar month is not specially handled.

## Re-running the checks

```bash
npm test
```

To add a new reference date, transcribe the values from the source into the
fixture table in `published-spread.test.ts` and note the source and location. Times
after midnight are written as `24:xx`, `25:xx` and so on.
