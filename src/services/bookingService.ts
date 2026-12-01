import { classesService } from './classesService'
import { useBookingStore } from '../store/bookingStore'

// Reads/writes the Zustand booking store directly — no server round-trip needed
// because bookings are client-side state for this demo.

export const bookingService = {
  async bookClass(classId: string): Promise<void> {
    const { bookedIds, book } = useBookingStore.getState()

    if (bookedIds.includes(classId)) {
      throw new Error('You have already booked this class')
    }

    // Validates capacity before mutating enrolled count
    await classesService.incrementEnrolled(classId)
    book(classId)
  },

  async cancelBooking(classId: string): Promise<void> {
    const { bookedIds, cancel } = useBookingStore.getState()

    if (!bookedIds.includes(classId)) {
      throw new Error('No booking found for this class')
    }

    await classesService.decrementEnrolled(classId)
    cancel(classId)
  },

  getMyBookings(): string[] {
    return useBookingStore.getState().bookedIds
  },
}
