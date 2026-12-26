import type { FitnessClass, ClassStatus } from '../types'

/** Recompute the stored `status` field from enrolled/capacity counts. */
function deriveStatus(enrolled: number, capacity: number, current: ClassStatus): ClassStatus {
  if (enrolled >= capacity) return 'full'
  if (current === 'full') return 'active'
  return current
}

/**
 * Returns a NEW FitnessClass with `enrolled` adjusted by `delta`, clamped
 * between 0 and `capacity`. `status` is recomputed from the new count.
 * The input object is never mutated.
 */
export function applyEnrollmentChange(
  gymClass: FitnessClass,
  delta: 1 | -1,
): FitnessClass {
  const enrolled = Math.min(
    gymClass.capacity,
    Math.max(0, gymClass.enrolled + delta),
  )
  return {
    ...gymClass,
    enrolled,
    status: deriveStatus(enrolled, gymClass.capacity, gymClass.status),
  }
}

/**
 * Returns a NEW array with `newBooking` appended.
 * The input array is never mutated.
 */
export function addBookingOptimistically(bookings: string[], newBooking: string): string[] {
  return [...bookings, newBooking]
}

/**
 * Returns a NEW array with the entry matching `classId` removed.
 * If `classId` is not present the returned array is equal (same length/values).
 * The input array is never mutated.
 */
export function removeBookingOptimistically(bookings: string[], classId: string): string[] {
  return bookings.filter((id) => id !== classId)
}
