// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { isTokenExpired, getMsUntilExpiry } from '../utils/session'

const NOW = 1_000_000

describe('isTokenExpired', () => {
  it('returns false before expiry', () => {
    expect(isTokenExpired(NOW + 1, NOW)).toBe(false)
  })

  it('returns true exactly at expiry', () => {
    expect(isTokenExpired(NOW, NOW)).toBe(true)
  })

  it('returns true after expiry', () => {
    expect(isTokenExpired(NOW - 1, NOW)).toBe(true)
  })

  it('returns true for null', () => {
    expect(isTokenExpired(null, NOW)).toBe(true)
  })
})

describe('getMsUntilExpiry', () => {
  it('returns remaining ms before expiry', () => {
    expect(getMsUntilExpiry(NOW + 500, NOW)).toBe(500)
  })

  it('returns 0 exactly at expiry', () => {
    expect(getMsUntilExpiry(NOW, NOW)).toBe(0)
  })

  it('returns 0 after expiry (never negative)', () => {
    expect(getMsUntilExpiry(NOW - 1, NOW)).toBe(0)
  })

  it('returns 0 for null', () => {
    expect(getMsUntilExpiry(null, NOW)).toBe(0)
  })
})
