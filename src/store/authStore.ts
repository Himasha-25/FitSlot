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

/*
 * Storage choice: localStorage via zustand/persist.
 * Trade-off: localStorage is accessible to any JS on the page (XSS risk).
 * For a real app, prefer httpOnly cookies for the token.
 * Here it's acceptable because the token is fake and carries no real privilege.
 */
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,

      setUser: (user) => set({ user }),

      logout: () => set({ user: null }),

      isAuthenticated: () => {
        const { user } = get()
        if (!user) return false
        if (isTokenExpired(user.expiresAt)) {
          set({ user: null }) // auto-clear expired session
          return false
        }
        return true
      },
    }),
    { name: 'fitslot-auth' }
  )
)
