import type { FitnessClass, Day } from '../types'
import { getBookedClasses, minutesUntilClass } from './bookingList'

// Weekday order matching the Day type — Monday-first (mirrors homeStats.ts)
const WEEKDAYS: Day[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
]
const JS_DAY_TO_INDEX: Record<number, number> = {
  1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 0: 6,
}

/** The next class that starts strictly later today, or null when none remain. */
export function getNextClassToday(
  classes: FitnessClass[],
  now: Date,
): FitnessClass | null {
  const todayName = WEEKDAYS[JS_DAY_TO_INDEX[now.getDay()]]
  const todayClasses = classes.filter((c) =>
    c.day === todayName && minutesUntilClass(c, now) < 24 * 60,
  )

  if (todayClasses.length === 0) return null

  return todayClasses.reduce((soonest, c) =>
    minutesUntilClass(c, now) < minutesUntilClass(soonest, now) ? c : soonest,
  )
}

/** Human-readable time until a class starts. Never returns a negative string. */
export function formatTimeUntil(startsAt: Date, now: Date): string {
  const diffMs = startsAt.getTime() - now.getTime()
  const totalMinutes = Math.max(0, Math.floor(diffMs / 60_000))

  if (totalMinutes < 1) return 'starting now'

  const hours = Math.floor(totalMinutes / 60)
  const mins  = totalMinutes % 60

  if (hours === 0) return `in ${mins} min`
  if (mins  === 0) return `in ${hours}h`
  return `in ${hours}h ${mins}m`
}

/** Sum of open spots across all classes; never negative. */
export function getOpenSpots(classes: FitnessClass[]): number {
  return classes.reduce((sum, c) => sum + Math.max(0, c.capacity - c.enrolled), 0)
}

/** The soonest upcoming booked class, or null when there are none. */
export function getNextBooking(
  bookedIds: string[],
  classes: FitnessClass[],
  now: Date,
): FitnessClass | null {
  const booked = getBookedClasses(bookedIds, classes, now)
  // getBookedClasses already sorts by soonest next occurrence
  return booked[0] ?? null
}

/** Build a Date for the next occurrence of a class's startTime (today or later). */
export function nextOccurrenceDate(cls: FitnessClass, now: Date): Date {
  const minsUntil = minutesUntilClass(cls, now)
  const result = new Date(now)
  result.setSeconds(0, 0)
  result.setMinutes(result.getMinutes() + minsUntil)
  return result
}
