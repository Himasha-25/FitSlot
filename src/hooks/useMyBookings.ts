import { useBookingStore } from '../store/bookingStore'

export const myBookingsKey = ['my-bookings'] as const

/**
 * Returns the current member's booked class IDs from the Zustand store.
 * Kept as a hook (not a plain selector) so components subscribe to store changes
 * and re-render automatically when bookings change.
 */
export function useMyBookings() {
  const bookedIds = useBookingStore((s) => s.bookedIds)
  const isBooked = useBookingStore((s) => s.isBooked)
  return { bookedIds, isBooked }
}
