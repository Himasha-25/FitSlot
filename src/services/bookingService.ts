import { classesService } from './classesService'
import { AlreadyBookedError, NoBookingError } from './bookingErrors'
import { useBookingStore } from '../store/bookingStore'

// Reads/writes the Zustand booking store directly — no server round-trip needed
// because bookings are client-side state for this demo.

export const bookingService = {
  async bookClass(classId: string): Promise<void> {
    const { bookedIds, book } = useBookingStore.getState()

    if (bookedIds.includes(classId)) {
      throw new AlreadyBookedError()
    }

    // incrementEnrolled throws ClassNotFoundError or ClassFullError if applicable
    await classesService.incrementEnrolled(classId)
    book(classId)
  },

  async cancelBooking(classId: string): Promise<void> {
    const { bookedIds, cancel } = useBookingStore.getState()

    if (!bookedIds.includes(classId)) {
      throw new NoBookingError()
    }

    await classesService.decrementEnrolled(classId)
    cancel(classId)
  },

  getMyBookings(): string[] {
    return useBookingStore.getState().bookedIds
  },
}
