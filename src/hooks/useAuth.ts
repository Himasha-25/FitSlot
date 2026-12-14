import { useMutation } from '@tanstack/react-query'
import { authService } from '../services/authService'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import { useBookingStore } from '../store/bookingStore'

/** Login mutation — on success seeds Zustand auth + booking stores */
export function useLogin() {
  const setUser = useAuthStore((s) => s.setUser)
  const addToast = useUIStore((s) => s.addToast)
  const book = useBookingStore((s) => s.book)
  const bookedIds = useBookingStore((s) => s.bookedIds)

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
      addToast(`Welcome back, ${authUser.name}!`, 'success')
    },
    onError: (err: Error) => addToast(err.message, 'error'),
  })
}

/** Convenience hook to read auth state anywhere */
export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return { user, logout, isAuthenticated }
}
