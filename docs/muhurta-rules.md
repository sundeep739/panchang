# Muhurta rules

How the Muhurta tab decides which days and times are good. The logic is in
[`src/lib/panchanga/election.ts`](../src/lib/panchanga/election.ts) and
[`yearPlan.ts`](../src/lib/panchanga/yearPlan.ts).

Muhurta selection has **no single agreed formula**; the classical texts differ.
The rules here follow the order of the *Muhurta Chintamani* and the reckoning used
by Drik Panchang, and they are validated against Drik's published wedding calendar
(see [Accuracy](accuracy.md)). Other traditions may differ.

## The three layers

Each day goes through up to three checks, and every rule that fires is shown in the
**Why this score** list.

1. **Panchanga shuddhi** — tithi, vara (weekday), nakshatra, yoga and karana.
2. **Personal bala** (optional) — tara bala and chandra bala, from a birth
   nakshatra and moon sign.
3. **Lagna shuddhi** — the rising sign at a clock time, used for the best-times
   windows.

A rule is either a **score adjustment** (it raises or lowers the total) or a
**block** (a hard exclusion that removes the day).

## Hard blocks

A blocked day is never offered.

| Rule | Applies to | Meaning |
|---|---|---|
| Amavasya | all | New-moon tithi. |
| Rikta tithi (4, 9, 14) | all except marriage | Considered empty for new beginnings. |
| Vyatipata, Vaidhriti yoga | all | Classically barred. |
| Vishti (Bhadra) karana | all | Barred while it runs; for weddings only if it covers every admitted stretch of the day. |
| Forbidden weekday | property and foundation only | Sun, Mars and Saturn for these works. |
| Kharmas | marriage, property | Sun in Dhanu or Meena. |
| Guru asta / Shukra asta | marriage, property | Jupiter within 11° or Venus within 8° of the Sun. |
| Sun in Kanya | marriage | Not used for weddings. |
| Chaturmas | marriage | From Devshayani Ekadashi to Prabodhini Ekadashi. |
| Non-vivaha nakshatra | marriage | Only 11 nakshatras are admitted. |

## Score adjustments

Positive scores help a day and negative scores hurt it.

| Check | Good | Poor |
|---|---|---|
| Tithi | Nanda/Bhadra +8; Jaya/Purna +12 | Activity-specific avoided tithi −10 |
| Vara | Suited weekday +8 | Avoided weekday −20 |
| Nakshatra | Suited nakshatra +15 | Tikshna/Ugra −12; otherwise −3 |
| Yoga | Auspicious yoga +5 | Minor inauspicious yoga −6 |
| Karana | Ordinary karana +4 | Fixed karanas −6 |
| Tara bala | Favourable tara +10 | Unfavourable −15 |
| Chandra bala | Houses 1, 3, 6, 7, 10, 11 +10 | Other houses −15 |
| Lagna | 8th and 12th empty +10; Moon in 3/6/10/11 +10; benefics support +6 each | Planet in 8th −14; in 12th −8; Moon elsewhere −4 or −8; malefics on 1/7 −6 each |
| Windows | Abhijit Muhurta +10 | Rahu Kaal blocks the slot; Yamaganda −15; Gulika −10 |

Day totals are the sum of the relevant checks, plus half of the best clock-time
slot's score, minus 5 for an Adhika month and 3 for a vriddhi day (in the Next days
view).

## Marriage

Weddings use stricter rules than the other activities.

- **Nakshatra** must be one of the eleven: Rohini, Mrigashira, Magha, Uttara
  Phalguni, Uttara Ashadha, Uttara Bhadrapada, Hasta, Swati, Anuradha, Mula, Revati.
- **Barred yogas**: Vishkambha, Atiganda, Shula, Ganda, Vyaghata, Vajra, Vyatipata,
  Parigha, Vaidhriti.
- **Whole-day reading.** The day is judged across the entire sunrise-to-sunrise
  span, not only at sunrise. A day is open if some stretch has an admitted
  nakshatra with neither a barred yoga nor Vishti running. This matches how
  published wedding almanacs work.
- **Weekday and Rikta tithi** are heavy penalties rather than blocks, because
  published almanacs open such days when the other limbs are clean.
- **Seasonal bars**: Kharmas, Sun in Kanya, Chaturmas, Guru asta and Shukra asta.

## Year planner classes

The Whole year view uses the day total:

| Class | Rule |
|---|---|
| Excellent | Not blocked and score ≥ 40 |
| Good | Not blocked and score ≥ 25 |
| Fair | Not blocked and below 25 |
| Avoid | Blocked |

The thresholds are `EXCELLENT_SCORE` and `GOOD_SCORE` in `yearPlan.ts`.

## Clock-time windows (lagna)

For a chosen day the finder walks daylight in 15-minute steps, scores each step on
its own tithi, nakshatra, yoga and karana plus lagna shuddhi, groups consecutive
steps that share a rising sign, and ranks the groups. Window edges are then refined
by bisection so they fall on the actual sign change, not the 15-minute grid.

## What is *not* modelled

- Navamsha shuddhi and Lattadi dosha.
- Regional or sampradaya-specific exceptions.
- Panchaka, Dagdha and similar extra rules.
- Personal matching of two charts (Kundali milan).

Treat results as a shortlist and have a pandit confirm important dates.

## Changing the rules

All activity rules live in the `ACTIVITY_RULES` table, and weights are literals next
to the check that uses them. After any change, run:

```bash
npm test
```

`vivah-year.test.ts` will fail if wedding results drift away from the reference
calendar.
