/**
 * Central query key factories.
 * Every hook that reads or invalidates a query must import from here so keys
 * are always consistent and refactoring touches one place.
 */

export const queryKeys = {
  classes: {
    all:    ['classes']              as const,
    detail: (id: string) =>
              ['classes', id]        as const,
  },

  myBookings: {
    all:         ['my-bookings']              as const,
    byUser: (userId: string) =>
               ['my-bookings', userId]        as const,
  },
}
