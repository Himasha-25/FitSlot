import { useMutation } from '@tanstack/react-query'
import { authService } from '../services/authService'
import { useAuthStore, isSessionValid } from '../store/authStore'
import { useToastStore } from '../store/toastStore'
import { useBookingStore } from '../store/bookingStore'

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

/** @deprecated Timers are now owned by authStore. Kept for API compatibility. */
export function useAutoLogout(): void {}
