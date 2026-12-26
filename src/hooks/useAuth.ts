import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { authService } from '../services/authService'
import { useAuthStore, isSessionValid } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import { useBookingStore } from '../store/bookingStore'
import { isTokenExpired, getMsUntilExpiry } from '../utils'

/** Login mutation — on success seeds Zustand auth + booking stores */
export function useLogin() {
  const setUser      = useAuthStore((s) => s.setUser)
  const showToast    = useToastStore((s) => s.showToast)
  const book         = useBookingStore((s) => s.book)
  const bookedIds    = useBookingStore((s) => s.bookedIds)

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.login(email, password),
    onSuccess: async (authUser) => {
      setUser(authUser)
      // Seed booking store with bookings from JSON for this user
      const ids = await authService.getUserBookings(authUser.id)
      ids.forEach((id) => {
        if (!bookedIds.includes(id)) book(id)
      })
      showToast({ variant: 'success', message: `Welcome back, ${authUser.name}!` })
    },
  })
}

/** Convenience hook to read auth state anywhere */
export function useAuth() {
  const user   = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  // isAuthenticated kept for event-handler / effect use only (has side effects)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return { user, logout, isAuthenticated, isSessionValid: () => isSessionValid(user) }
}

/**
 * Watches the token expiry and logs the user out + redirects when it expires.
 * Must be called once at the app shell level (Layout) — not in every component.
 * Runs the side effect in useEffect, never during render.
 */
export function useAutoLogout() {
  const user      = useAuthStore((s) => s.user)
  const logout    = useAuthStore((s) => s.logout)
  const showToast = useToastStore((s) => s.showToast)
  const navigate  = useNavigate()

  useEffect(() => {
    if (!user) return

    const msUntilExpiry = getMsUntilExpiry(user.expiresAt, Date.now())
    if (isTokenExpired(user.expiresAt, Date.now())) {
      // Already expired on mount — log out immediately (in effect, not render)
      logout()
      showToast({ variant: 'warning', message: 'Your session expired. Please log in again.' })
      navigate('/login', { replace: true })
      return
    }

    // Schedule logout for when the token actually expires
    const id = setTimeout(() => {
      logout()
      showToast({ variant: 'warning', message: 'Your session expired. Please log in again.' })
      navigate('/login', { replace: true })
    }, msUntilExpiry)

    return () => clearTimeout(id)
  }, [user, logout, showToast, navigate])
}
