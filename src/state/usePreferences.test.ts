import { describe, it, expect } from 'vitest'
import { formatDuration } from './usePreferences'

describe('formatDuration', () => {
  it('formats a JD span in hours and minutes', () => {
    expect(formatDuration(10 / 24 + 20 / 1440)).toBe('10h 20m')
    expect(formatDuration(0.5)).toBe('12h 0m')
  })

  it('carries a rounded 60th minute into the hour', () => {
    expect(formatDuration(1 / 24 - 0.2 / 1440)).toBe('1h 0m')
  })
})
