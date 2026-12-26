/** Thrown when a member tries to book a class they already have a booking for */
export class AlreadyBookedError extends Error {
  constructor() {
    super('You have already booked this class')
    this.name = 'AlreadyBookedError'
  }
}

/** Thrown when a member tries to book a class that has no spots left */
export class ClassFullError extends Error {
  constructor() {
    super('Sorry, this class filled up while you were looking')
    this.name = 'ClassFullError'
  }
}

/** Thrown when the requested class id does not exist in the data store */
export class ClassNotFoundError extends Error {
  constructor(id: string) {
    super(`Class ${id} not found`)
    this.name = 'ClassNotFoundError'
  }
}

/** Thrown when a member tries to cancel a booking they do not have */
export class NoBookingError extends Error {
  constructor() {
    super('No booking found for this class')
    this.name = 'NoBookingError'
  }
}

/** Thrown when a protected action is attempted with an expired token */
export class TokenExpiredError extends Error {
  constructor() {
    super('Your session expired. Please log in again.')
    this.name = 'TokenExpiredError'
  }
}
