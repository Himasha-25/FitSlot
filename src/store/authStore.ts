import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser } from '../types'
import { isTokenExpired } from '../utils'

interface AuthStore {
  user: AuthUser | null
  setUser: (user: AuthUser) => void
  logout: () => void
  isAuthenticated: () => boolean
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

      setUser: (user) => set({ user }),

      logout: () => set({ user: null }),

      /**
       * isAuthenticated() calls set() when the token has expired.
       * ONLY call this inside event handlers, mutation callbacks, or effects —
       * never during render. Use isSessionValid(user) for render-time checks.
       */
      isAuthenticated: () => {
        const { user } = get()
        if (!user) return false
        if (isTokenExpired(user.expiresAt, Date.now())) {
          set({ user: null }) // side effect: clears expired session
          return false
        }
        return true
      },
    }),
    { name: 'fitslot-auth' }
  )
)
