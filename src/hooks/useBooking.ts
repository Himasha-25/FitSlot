import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingService } from '../services/bookingService'
import { TokenExpiredError } from '../services/bookingErrors'
import { useAuthStore } from '../store/authStore'
import { isTokenExpired } from '../utils'
import { handleMutationError } from '../utils/handleMutationError'
import { queryKeys } from './queryKeys'

function guardSession(): void {
  const { user } = useAuthStore.getState()
  if (!user || isTokenExpired(user.expiresAt, Date.now())) throw new TokenExpiredError()
}

/** Invalidates all queries that depend on booking/capacity state */
function invalidateAll(queryClient: ReturnType<typeof useQueryClient>, classId: string) {
  queryClient.invalidateQueries({ queryKey: queryKeys.classes.all })
  queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(classId) })
  queryClient.invalidateQueries({ queryKey: queryKeys.myBookings.all })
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
