import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useThemeStore } from '../store/themeStore'

// Helper: reset store to a known state between tests
function resetStore(theme: 'light' | 'dark' = 'light') {
  useThemeStore.setState({ theme, _userChose: false })
  document.documentElement.setAttribute('data-bs-theme', theme)
}

beforeEach(() => {
  localStorage.clear()
  resetStore('light')
})

describe('themeStore — toggleTheme', () => {
  it('flips light → dark', () => {
    useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState().theme).toBe('dark')
  })

  it('flips dark → light', () => {
    resetStore('dark')
    useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState().theme).toBe('light')
  })

  it('sets data-bs-theme on documentElement', () => {
    useThemeStore.getState().toggleTheme()
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('dark')
  })

  it('persists the new theme to localStorage', () => {
    useThemeStore.getState().toggleTheme()
    expect(localStorage.getItem('fitslot-theme')).toBe('dark')
  })

  it('marks _userChose = true after toggle', () => {
    useThemeStore.getState().toggleTheme()
    expect(useThemeStore.getState()._userChose).toBe(true)
  })
})

describe('themeStore — setTheme', () => {
  it('sets theme to dark', () => {
    useThemeStore.getState().setTheme('dark')
    expect(useThemeStore.getState().theme).toBe('dark')
  })

  it('applies data-bs-theme to documentElement', () => {
    useThemeStore.getState().setTheme('dark')
    expect(document.documentElement.getAttribute('data-bs-theme')).toBe('dark')
  })
})

describe('themeStore — localStorage failure', () => {
  it('does not crash when localStorage.setItem throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('QuotaExceededError')
    })
    expect(() => useThemeStore.getState().toggleTheme()).not.toThrow()
    // Theme still flips in memory
    expect(useThemeStore.getState().theme).toBe('dark')
  })
})
