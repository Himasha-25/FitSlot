// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useSessionWatcher } from '../hooks/useSessionWatcher'
import { useAuthStore } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import type { AuthUser } from '../types'

function expiredUser(): AuthUser {
  return {
    id: 'u1', name: 'Test', email: 't@t.com', role: 'member',
    token: 'tok', expiresAt: Date.now() - 1,
  }
}

beforeEach(() => {
  useAuthStore.setState({ user: null })
  useToastStore.setState({ toasts: [] })
})

afterEach(() => {
  useAuthStore.setState({ user: null })
  useToastStore.setState({ toasts: [] })
})

describe('useSessionWatcher', () => {
  it('logs out an expired session when visibilitychange fires with visible', () => {
    useAuthStore.setState({ user: expiredUser() })

    renderHook(() => useSessionWatcher())

    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))

    expect(useAuthStore.getState().user).toBeNull()
    expect(
      useToastStore.getState().toasts.some(t => t.message === 'Your session expired. Please log in again.')
    ).toBe(true)
  })

  it('does not call checkSession after unmount', () => {
    useAuthStore.setState({ user: expiredUser() })

    const { unmount } = renderHook(() => useSessionWatcher())
    unmount()

    // Reset user so we can detect if checkSession fires again
    useAuthStore.setState({ user: expiredUser() })
    useToastStore.setState({ toasts: [] })

    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))

    // Listener was removed — user should still be set, no toast
    expect(useAuthStore.getState().user).not.toBeNull()
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })
})
