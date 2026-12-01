import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface BookingStore {
  bookedIds: string[]
  book: (classId: string) => void
  cancel: (classId: string) => void
  isBooked: (classId: string) => boolean
}

// Persisted so bookings survive a tab refresh within the same session
export const useBookingStore = create<BookingStore>()(
  persist(
    (set, get) => ({
      bookedIds: [],
      book: (classId) =>
        set((s) => ({ bookedIds: [...s.bookedIds, classId] })),
      cancel: (classId) =>
        set((s) => ({ bookedIds: s.bookedIds.filter((id) => id !== classId) })),
      isBooked: (classId) => get().bookedIds.includes(classId),
    }),
    { name: 'fitslot-bookings' }
  )
)
