/**
 * Moon phase — the illuminated fraction and the Moon's age.
 */

import { Illumination, MoonPhase, Body } from 'astronomy-engine'
import { elongation } from '../astro/ephemeris'
import { jdToDate } from '../astro/julian'
import type { MoonPhaseInfo } from './types'

/** Mean length of the synodic month in days. */
export const SYNODIC_MONTH = 29.530588853

/** The name of a phase given the illuminated fraction and the age. */
function phaseName(ageDays: number): { name: string; emoji: string } {
  // Age 0 = new moon, 7.4 = first quarter, 14.8 = full, 22.1 = last quarter.
  const t = ageDays / SYNODIC_MONTH
  if (t < 0.02 || t > 0.98) return { name: 'New Moon', emoji: '🌑' }
  if (t < 0.23) return { name: 'Waxing Crescent', emoji: '🌒' }
  if (t < 0.27) return { name: 'First Quarter', emoji: '🌓' }
  if (t < 0.48) return { name: 'Waxing Gibbous', emoji: '🌔' }
  if (t < 0.52) return { name: 'Full Moon', emoji: '🌕' }
  if (t < 0.73) return { name: 'Waning Gibbous', emoji: '🌖' }
  if (t < 0.77) return { name: 'Last Quarter', emoji: '🌗' }
  if (t < 0.98) return { name: 'Waning Crescent', emoji: '🌘' }
  return { name: 'New Moon', emoji: '🌑' }
}

/**
 * Moon phase information at a Julian Day.
 *
 * The phase angle is the Sun–Moon–Earth angle; the illuminated fraction of
 * the disc is (1 + cos(phaseAngle)) / 2.
 */
export function moonPhaseAt(jd: number): MoonPhaseInfo {
  const date = jdToDate(jd)
  const illum = Illumination(Body.Moon, date)
  const phase = MoonPhase(date)
  const illumination = illum.phase_fraction

  // The age is the elapsed time since the last new moon. The elongation
  // tells us how far through the synodic month we are: 0° = new moon.
  const el = elongation(jd)
  const ageDays = (el / 360) * SYNODIC_MONTH

  const { name, emoji } = phaseName(ageDays)

  return { phase, illumination, ageDays, name, emoji }
}
