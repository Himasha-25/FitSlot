import { describe, it, expect } from 'vitest'
import { resolveBackgroundMotion } from '../utils/backgroundMotion'

describe('resolveBackgroundMotion', () => {
  it('stored "on" wins even when reduced motion is requested', () => {
    expect(resolveBackgroundMotion('on', true)).toBe(true)
  })

  it('stored "off" wins even when reduced motion is NOT requested', () => {
    expect(resolveBackgroundMotion('off', false)).toBe(false)
  })

  it('invalid stored value is ignored — falls back to system (reduced motion)', () => {
    expect(resolveBackgroundMotion('yes', true)).toBe(false)
  })

  it('invalid stored value is ignored — falls back to system (no reduced motion)', () => {
    expect(resolveBackgroundMotion('yes', false)).toBe(true)
  })

  it('null stored value + reduced motion → false', () => {
    expect(resolveBackgroundMotion(null, true)).toBe(false)
  })

  it('null stored value + no reduced motion → true (default animate)', () => {
    expect(resolveBackgroundMotion(null, false)).toBe(true)
  })
})
