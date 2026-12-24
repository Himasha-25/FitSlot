import type { AuthUser, FitnessClass } from '../types'

export type BookingStatus = 'guest' | 'admin' | 'booked' | 'full' | 'available'

export interface BookingStateResult {
  status: BookingStatus
  canBook: boolean
  canCancel: boolean
  reason: string
}

/**
 * Derives what action (if any) the current user can take on a class.
 * Mirrors the rules enforced in bookingService so the UI and service never disagree.
 *
 * AuthUser is used here (not User) because that is what the auth store holds after login.
 */
export function getBookingState(params: {
  user: AuthUser | null
  gymClass: FitnessClass
  isBooked: boolean
}): BookingStateResult {
  const { user, gymClass, isBooked } = params

  if (!user) {
    return { status: 'guest', canBook: false, canCancel: false, reason: 'Log in to book this class' }
  }

  if (user.role === 'admin') {
    return { status: 'admin', canBook: false, canCancel: false, reason: 'Admins manage classes and cannot book them' }
  }

  if (isBooked) {
    return { status: 'booked', canBook: false, canCancel: true, reason: "You're booked into this class" }
  }

  if (gymClass.enrolled >= gymClass.capacity) {
    return { status: 'full', canBook: false, canCancel: false, reason: 'This class is full' }
  }

  return { status: 'available', canBook: true, canCancel: false, reason: '' }
}
