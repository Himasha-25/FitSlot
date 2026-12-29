import { describe, it, expect } from 'vitest'
import { shouldAutoplayVideo } from '../utils/mediaPreference'

const base = {
  prefersReducedMotion: false,
  saveData: false,
  effectiveType: '4g' as string | undefined,
  isNarrowScreen: false,
}

describe('shouldAutoplayVideo', () => {
  it('returns false when prefersReducedMotion is true', () => {
    expect(shouldAutoplayVideo({ ...base, prefersReducedMotion: true })).toBe(false)
  })

  it('returns true when prefersReducedMotion is false', () => {
    expect(shouldAutoplayVideo({ ...base, prefersReducedMotion: false })).toBe(true)
  })

  it('returns false when saveData is true', () => {
    expect(shouldAutoplayVideo({ ...base, saveData: true })).toBe(false)
  })

  it('returns false for effectiveType slow-2g', () => {
    expect(shouldAutoplayVideo({ ...base, effectiveType: 'slow-2g' })).toBe(false)
  })

  it('returns false for effectiveType 2g', () => {
    expect(shouldAutoplayVideo({ ...base, effectiveType: '2g' })).toBe(false)
  })

  it('returns false for effectiveType 3g', () => {
    expect(shouldAutoplayVideo({ ...base, effectiveType: '3g' })).toBe(false)
  })

  it('returns true for effectiveType 4g', () => {
    expect(shouldAutoplayVideo({ ...base, effectiveType: '4g' })).toBe(true)
  })

  it('returns false when isNarrowScreen is true', () => {
    expect(shouldAutoplayVideo({ ...base, isNarrowScreen: true })).toBe(false)
  })

  it('returns true when all conditions are favourable', () => {
    expect(shouldAutoplayVideo(base)).toBe(true)
  })
})
