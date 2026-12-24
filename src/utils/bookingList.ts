import type { FitnessClass, Day } from '../types'

// Weekday order matching the Day type — Monday-first
const WEEKDAYS: Day[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
]

// JS Date.getDay() is 0=Sunday…6=Saturday; map to Monday-first index
const JS_DAY_TO_INDEX: Record<number, number> = {
  1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 0: 6,
}

/**
 * Minutes from `now` until the next occurrence of a class.
 * Extracted from homeStats.ts so both helpers share identical logic.
 * Exported for unit testing.
 */
export function minutesUntilClass(cls: FitnessClass, now: Date): number {
  const todayIndex = JS_DAY_TO_INDEX[now.getDay()]
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  const clsDayIndex = WEEKDAYS.indexOf(cls.day)
  const [h, m] = cls.startTime.split(':').map(Number)
  const clsMinutes = h * 60 + m

  let daysAhead = clsDayIndex - todayIndex
  if (daysAhead < 0) daysAhead += 7
  // Same day but already past → next week
  if (daysAhead === 0 && clsMinutes <= nowMinutes) daysAhead = 7

  return daysAhead * 24 * 60 + clsMinutes
}

/**
 * Joins booked IDs with their class objects, skips any ID whose class no
 * longer exists (e.g. admin deleted it), and sorts by soonest next occurrence.
 * `now` is a parameter so the function is pure and unit-testable.
 */
export function getBookedClasses(
  bookedIds: string[],
  classes: FitnessClass[],
  now: Date,
): FitnessClass[] {
  const classMap = new Map(classes.map((c) => [c.id, c]))

  const booked: FitnessClass[] = []
  for (const id of bookedIds) {
    const cls = classMap.get(id)
    if (cls) booked.push(cls)
    // silently skip IDs whose class no longer exists
  }

  return booked.sort((a, b) => minutesUntilClass(a, now) - minutesUntilClass(b, now))
}
