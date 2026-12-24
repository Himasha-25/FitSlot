import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingService } from '../services/bookingService'
import { classKeys } from './useClasses'
import { myBookingsKey } from './useMyBookings'

/** Invalidates all queries that depend on booking/capacity state */
function invalidateAll(queryClient: ReturnType<typeof useQueryClient>, classId: string) {
  queryClient.invalidateQueries({ queryKey: classKeys.all })
  queryClient.invalidateQueries({ queryKey: classKeys.detail(classId) })
  // myBookingsKey is derived from Zustand store, but invalidating it triggers
  // any TanStack Query consumers that may be added later
  queryClient.invalidateQueries({ queryKey: myBookingsKey })
}

/** Book a class — delegates all rule enforcement to bookingService */
export function useBookClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (classId: string) => bookingService.bookClass(classId),
    onSuccess: (_data, classId) => invalidateAll(queryClient, classId),
  })
}

/** Cancel a booking — delegates all rule enforcement to bookingService */
export function useCancelBooking() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (classId: string) => bookingService.cancelBooking(classId),
    onSuccess: (_data, classId) => invalidateAll(queryClient, classId),
  })
}
