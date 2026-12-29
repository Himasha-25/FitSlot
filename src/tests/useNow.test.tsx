import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useNow } from '../hooks/useNow'

const originalVisibilityState = Object.getOwnPropertyDescriptor(document, 'visibilityState')

afterEach(() => {
  vi.useRealTimers()
  if (originalVisibilityState) Object.defineProperty(document, 'visibilityState', originalVisibilityState)
  else Reflect.deleteProperty(document, 'visibilityState')
  vi.restoreAllMocks()
})

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state })
}

describe('useNow', () => {
  it('updates after the interval', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 1, 8, 0))
    const { result } = renderHook(() => useNow(60_000))
    const initial = result.current
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(result.current).not.toBe(initial)
    expect(result.current.getMinutes()).toBe(1)
  })

  it('pauses while hidden and refreshes immediately when visible', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 1, 8, 0))
    setVisibility('visible')
    const { result } = renderHook(() => useNow(60_000))
    const initial = result.current
    act(() => {
      setVisibility('hidden')
      document.dispatchEvent(new Event('visibilitychange'))
      vi.advanceTimersByTime(120_000)
    })
    expect(result.current).toBe(initial)
    act(() => {
      vi.setSystemTime(new Date(2026, 5, 1, 8, 5))
      setVisibility('visible')
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(result.current.getMinutes()).toBe(5)
  })

  it('cleans up its interval on unmount', () => {
    vi.useFakeTimers()
    setVisibility('visible')
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval')
    const { unmount } = renderHook(() => useNow(60_000))
    unmount()
    expect(clearIntervalSpy).toHaveBeenCalled()
  })
})
