import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser } from '../types'
import { isTokenExpired, getMsUntilExpiry } from '../utils'
import { useToastStore } from './toastStore'

// ── Module-scope timer ids (exactly one warning + one expiry at a time) ───────

let warningTimer: ReturnType<typeof setTimeout> | null = null
let expiryTimer:  ReturnType<typeof setTimeout> | null = null

function clearTimers(): void {
  if (warningTimer !== null) { clearTimeout(warningTimer); warningTimer = null }
  if (expiryTimer  !== null) { clearTimeout(expiryTimer);  expiryTimer  = null }
}

const WARNING_MS = 60_000

function scheduleTimers(expiresAt: number): void {
  clearTimers()

  const msLeft = getMsUntilExpiry(expiresAt, Date.now())

  if (msLeft > WARNING_MS) {
    warningTimer = setTimeout(() => {
      warningTimer = null
      useToastStore.getState().showToast({
        variant: 'warning',
        message: 'Your session will expire in 1 minute.',
      })
    }, msLeft - WARNING_MS)
  }

  expiryTimer = setTimeout(() => {
    expiryTimer = null
    useAuthStore.getState().logout()
    useToastStore.getState().showToast({
      variant: 'warning',
      message: 'Your session expired. Please log in again.',
    })
  }, msLeft)
}

// ── Store ─────────────────────────────────────────────────────────────────────

interface AuthStore {
  user: AuthUser | null
  setUser: (user: AuthUser) => void
  logout: () => void
  isAuthenticated: () => boolean
  checkSession: () => void
}

/**
 * Pure read — safe to call during render.
 * Returns true only if a user exists AND their token has not expired.
 * Does NOT call set() or produce any side effects.
 */
export function isSessionValid(user: AuthUser | null): boolean {
  if (!user) return false
  return !isTokenExpired(user.expiresAt, Date.now())
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,

      setUser: (user) => {
        set({ user })
        scheduleTimers(user.expiresAt)
      },

      logout: () => {
        clearTimers()
        set({ user: null })
      },

      /**
       * isAuthenticated() calls set() when the token has expired.
       * ONLY call this inside event handlers, mutation callbacks, or effects —
       * never during render. Use isSessionValid(user) for render-time checks.
       */
      isAuthenticated: () => {
        const { user } = get()
        if (!user) return false
        if (isTokenExpired(user.expiresAt, Date.now())) {
          set({ user: null })
          return false
        }
        return true
      },

      /**
       * Call from an effect after mount to handle a token that expired while
       * the app was closed. Fires the expiry-logout path once; no-op if valid.
       */
      checkSession: () => {
        const { user } = get()
        if (!user) return
        if (isTokenExpired(user.expiresAt, Date.now())) {
          clearTimers()
          set({ user: null })
          useToastStore.getState().showToast({
            variant: 'warning',
            message: 'Your session expired. Please log in again.',
          })
        }
      },
    }),
    {
      name: 'fitslot-auth',
      onRehydrateStorage: () => (state) => {
        if (!state?.user) return
        if (isTokenExpired(state.user.expiresAt, Date.now())) {
          // Already expired — drop silently, no toast, no set() during render
          state.user = null
        } else {
          scheduleTimers(state.user.expiresAt)
        }
      },
    }
  )
)
