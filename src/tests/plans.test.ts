import { describe, expect, it } from 'vitest'
import { formatPrice, getAnnualSavingsPercent, getMonthlyEquivalent } from '../utils/plans'

describe('formatPrice', () => {
  it('returns "Free" for 0 cents', () => {
    expect(formatPrice(0)).toBe('Free')
  })

  it('formats 1200 cents as $12', () => {
    expect(formatPrice(1200)).toBe('$12')
  })

  it('formats 4900 cents as $49', () => {
    expect(formatPrice(4900)).toBe('$49')
  })

  it('formats 49900 cents as $499', () => {
    expect(formatPrice(49900)).toBe('$499')
  })
})

describe('getAnnualSavingsPercent', () => {
  it('calculates correct savings percent', () => {
    // monthly $49 × 12 = $588; annual $468 → saves $120 → ~20%
    expect(getAnnualSavingsPercent(4900, 46800)).toBe(20)
  })

  it('returns 0 when annual is not cheaper than monthly × 12', () => {
    expect(getAnnualSavingsPercent(4900, 58800)).toBe(0)
  })

  it('returns 0 when monthly is 0', () => {
    expect(getAnnualSavingsPercent(0, 46800)).toBe(0)
  })
})

describe('getMonthlyEquivalent', () => {
  it('divides annual cents by 12 and rounds', () => {
    // 46800 / 12 = 3900 exactly
    expect(getMonthlyEquivalent(46800)).toBe(3900)
  })

  it('rounds fractional result', () => {
    // 46900 / 12 = 3908.33… → 3908
    expect(getMonthlyEquivalent(46900)).toBe(3908)
  })
})
