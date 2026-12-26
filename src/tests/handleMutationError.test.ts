// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { handleMutationError } from '../utils/handleMutationError'
import { TokenExpiredError } from '../services/bookingErrors'
import { useAuthStore } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import type { AuthUser } from '../types'

function validUser(): AuthUser {
  return {
    id: 'u1', name: 'Test', email: 't@t.com', role: 'member',
    token: 'tok', expiresAt: Date.now() + 60_000,
  }
}

beforeEach(() => {
  useAuthStore.setState({ user: validUser() })
  useToastStore.setState({ toasts: [] })
})

describe('handleMutationError', () => {
  it('returns true, calls checkSession, and logs out for TokenExpiredError', () => {
    // Make the session expired so checkSession actually logs out
    useAuthStore.setState({ user: { ...validUser(), expiresAt: Date.now() - 1 } })

    const result = handleMutationError(new TokenExpiredError())

    expect(result).toBe(true)
    expect(useAuthStore.getState().user).toBeNull()
    expect(
      useToastStore.getState().toasts.some(t => t.message === 'Your session expired. Please log in again.')
    ).toBe(true)
  })

  it('returns false for a generic Error and leaves the session alone', () => {
    const result = handleMutationError(new Error('network failure'))

    expect(result).toBe(false)
    expect(useAuthStore.getState().user).not.toBeNull()
    expect(useToastStore.getState().toasts).toHaveLength(0)
  })

  it('returns false for a non-Error value and leaves the session alone', () => {
    const result = handleMutationError('something went wrong')

    expect(result).toBe(false)
    expect(useAuthStore.getState().user).not.toBeNull()
  })
})
