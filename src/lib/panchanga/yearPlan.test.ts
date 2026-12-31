import { describe, it, expect } from 'vitest'
import { planMonth, summarise, classify } from './yearPlan'

const delhi = { latitude: 28.6139, longitude: 77.209, zone: 'Asia/Kolkata', ayanamsa: 'lahiri' as const }

describe('year planner', () => {
  it('covers every day of the month once, in order', () => {
    const days = planMonth({ year: 2027, month: 2, ...delhi, activity: 'any' })
    expect(days).toHaveLength(28)
    expect(days.map((d) => d.day)).toEqual(Array.from({ length: 28 }, (_, i) => i + 1))
  })

  it('marks every day of Kharmas as blocked for marriage and says why', () => {
    const days = planMonth({ year: 2027, month: 1, ...delhi, activity: 'marriage' })
    const early = days.filter((d) => d.day <= 13)
    expect(early.every((d) => d.cls === 'blocked')).toBe(true)
    expect(early.every((d) => d.blockedBy.includes('kharmas'))).toBe(true)
  })

  it('leaves some days open for marriage once Kharmas ends', () => {
    const days = planMonth({ year: 2027, month: 2, ...delhi, activity: 'marriage' })
    expect(summarise(days).excellent + summarise(days).good + summarise(days).fair).toBeGreaterThan(0)
  })

  it('classifies by score and block', () => {
    expect(classify(50, false)).toBe('excellent')
    expect(classify(30, false)).toBe('good')
    expect(classify(5, false)).toBe('fair')
    expect(classify(99, true)).toBe('blocked')
  })
})
