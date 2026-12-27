import { describe, it, expect } from 'vitest'
import { easeOutCubic, getCountValue } from '../utils/countUp'

describe('easeOutCubic', () => {
  it('returns 0 at t=0', () => {
    expect(easeOutCubic(0)).toBe(0)
  })

  it('returns 1 at t=1', () => {
    expect(easeOutCubic(1)).toBe(1)
  })

  it('is monotonically increasing between 0 and 1', () => {
    const steps = 20
    let prev = easeOutCubic(0)
    for (let i = 1; i <= steps; i++) {
      const current = easeOutCubic(i / steps)
      expect(current).toBeGreaterThanOrEqual(prev)
      prev = current
    }
  })

  it('clamps values below 0 to 0', () => {
    expect(easeOutCubic(-0.5)).toBe(0)
  })

  it('clamps values above 1 to 1', () => {
    expect(easeOutCubic(1.5)).toBe(1)
  })
})

describe('getCountValue', () => {
  it('returns 0 at progress 0', () => {
    expect(getCountValue(100, 0)).toBe(0)
  })

  it('returns target at progress 1', () => {
    expect(getCountValue(100, 1)).toBe(100)
  })

  it('rounds to nearest integer', () => {
    // At progress 0.5 the eased value is not a whole number — must be rounded
    const result = getCountValue(10, 0.5)
    expect(Number.isInteger(result)).toBe(true)
  })

  it('clamps result to [0, target]', () => {
    expect(getCountValue(50, -1)).toBe(0)
    expect(getCountValue(50, 2)).toBe(50)
  })

  it('returns 0 for target 0', () => {
    expect(getCountValue(0, 0.5)).toBe(0)
  })

  it('returns 0 for a negative target', () => {
    expect(getCountValue(-10, 0.5)).toBe(0)
  })

  it('returns 0 for NaN target', () => {
    expect(getCountValue(NaN, 0.5)).toBe(0)
  })

  it('returns 0 for Infinity target', () => {
    expect(getCountValue(Infinity, 0.5)).toBe(0)
  })
})
