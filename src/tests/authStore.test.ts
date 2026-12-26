// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useAuthStore } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import type { AuthUser } from '../types'

function makeUser(ttlMs: number): AuthUser {
  return {
    id: 'user-1',
    name: 'Test User',
    email: 'test@demo.com',
    role: 'member',
    token: 'fake-token',
    expiresAt: Date.now() + ttlMs,
  }
}

beforeEach(() => {
  useAuthStore.setState({ user: null })
  useToastStore.setState({ toasts: [] })
})

afterEach(() => {
  useAuthStore.getState().logout()
  vi.useRealTimers()
})

describe('authStore timers', () => {
  it('shows warning toast at 30 s and expiry toast + logout at 90 s (TTL = 90 s)', () => {
    vi.useFakeTimers()

    const user = makeUser(90_000)
    useAuthStore.getState().setUser(user)

    // At 29 s — no toasts yet
    vi.advanceTimersByTime(29_000)
    expect(useToastStore.getState().toasts).toHaveLength(0)

    // At 30 s — warning fires (90 s - 60 s = 30 s mark)
    vi.advanceTimersByTime(1_000)
    const toastsAfterWarning = useToastStore.getState().toasts
    expect(toastsAfterWarning).toHaveLength(1)
    expect(toastsAfterWarning[0].message).toBe('Your session will expire in 1 minute.')
    expect(toastsAfterWarning[0].variant).toBe('warning')

    // At 90 s — expiry fires
    vi.advanceTimersByTime(60_000)
    const toastsAfterExpiry = useToastStore.getState().toasts
    expect(toastsAfterExpiry.some(t => t.message === 'Your session expired. Please log in again.')).toBe(true)
    expect(useAuthStore.getState().user).toBeNull()

    // Advance further — no additional toasts
    const countAfterExpiry = toastsAfterExpiry.length
    vi.advanceTimersByTime(120_000)
    expect(useToastStore.getState().toasts).toHaveLength(countAfterExpiry)
  })

  it('logout clears timers — no toasts fire after logout', () => {
    vi.useFakeTimers()

    const user = makeUser(90_000)
    useAuthStore.getState().setUser(user)

    vi.advanceTimersByTime(20_000)
    useAuthStore.getState().logout()

    expect(useAuthStore.getState().user).toBeNull()

    // Advance past both timer points — nothing should fire
    vi.advanceTimersByTime(120_000)
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })

  it('checkSession logs out an expired session exactly once and does nothing for a valid one', () => {
    vi.useFakeTimers()

    // Valid session — checkSession should be a no-op
    const validUser = makeUser(90_000)
    useAuthStore.getState().setUser(validUser)
    useAuthStore.getState().checkSession()
    expect(useAuthStore.getState().user).not.toBeNull()
    expect(useToastStore.getState().toasts).toHaveLength(0)

    // Expired session — checkSession should logout + toast once
    useAuthStore.setState({ user: { ...validUser, expiresAt: Date.now() - 1 } })
    useToastStore.setState({ toasts: [] })
    useAuthStore.getState().checkSession()
    expect(useAuthStore.getState().user).toBeNull()
    const toasts = useToastStore.getState().toasts
    expect(toasts).toHaveLength(1)
    expect(toasts[0].message).toBe('Your session expired. Please log in again.')

    // Call again — already logged out, no duplicate toast
    useAuthStore.getState().checkSession()
    expect(useToastStore.getState().toasts).toHaveLength(1)
  })
})
