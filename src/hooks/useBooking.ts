import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingService } from '../services/bookingService'
import { TokenExpiredError } from '../services/bookingErrors'
import { useAuthStore } from '../store/authStore'
import { isTokenExpired } from '../utils'
import { handleMutationError } from '../utils/handleMutationError'
import { classKeys } from './useClasses'
import { myBookingsKey } from './useMyBookings'

function guardSession(): void {
  const { user } = useAuthStore.getState()
  if (!user || isTokenExpired(user.expiresAt, Date.now())) throw new TokenExpiredError()
}

/** Invalidates all queries that depend on booking/capacity state */
function invalidateAll(queryClient: ReturnType<typeof useQueryClient>, classId: string) {
  queryClient.invalidateQueries({ queryKey: classKeys.all })
  queryClient.invalidateQueries({ queryKey: classKeys.detail(classId) })
  queryClient.invalidateQueries({ queryKey: myBookingsKey })
}

/** Book a class — delegates all rule enforcement to bookingService */
export function useBookClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (classId: string) => { guardSession(); return bookingService.bookClass(classId) },
    onSuccess: (_data, classId) => invalidateAll(queryClient, classId),
    onError: (error) => handleMutationError(error),
  })
}

/** Cancel a booking — delegates all rule enforcement to bookingService */
export function useCancelBooking() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (classId: string) => { guardSession(); return bookingService.cancelBooking(classId) },
    onSuccess: (_data, classId) => invalidateAll(queryClient, classId),
    onError: (error) => handleMutationError(error),
  })
}
