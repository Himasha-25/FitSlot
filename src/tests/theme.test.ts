import { describe, it, expect } from 'vitest'
import { isTheme, resolveInitialTheme } from '../utils/theme'

describe('isTheme', () => {
  it('accepts "light"', () => expect(isTheme('light')).toBe(true))
  it('accepts "dark"',  () => expect(isTheme('dark')).toBe(true))
  it('rejects "auto"', () => expect(isTheme('auto')).toBe(false))
  it('rejects null',   () => expect(isTheme(null)).toBe(false))
  it('rejects number', () => expect(isTheme(1)).toBe(false))
})

describe('resolveInitialTheme', () => {
  it('returns stored "dark" even when system is light', () => {
    expect(resolveInitialTheme('dark', false)).toBe('dark')
  })

  it('returns stored "light" even when system is dark', () => {
    expect(resolveInitialTheme('light', true)).toBe('light')
  })

  it('ignores invalid stored value and uses system dark', () => {
    expect(resolveInitialTheme('auto', true)).toBe('dark')
  })

  it('ignores invalid stored value and defaults to light', () => {
    expect(resolveInitialTheme('auto', false)).toBe('light')
  })

  it('returns "dark" when stored is null and system prefers dark', () => {
    expect(resolveInitialTheme(null, true)).toBe('dark')
  })

  it('returns "light" when stored is null and system prefers light', () => {
    expect(resolveInitialTheme(null, false)).toBe('light')
  })
})
