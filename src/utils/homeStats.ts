import type { FitnessClass, ClassType, Day } from '../types'

// Canonical weekday order matching the Day type in types/index.ts
const WEEKDAYS: Day[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
]

// JS Date.getDay() returns 0=Sunday … 6=Saturday; map to our Monday-first order
const JS_DAY_TO_INDEX: Record<number, number> = {
  1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 0: 6,
}

/** Returns the weekday name for a Date, matching the Day strings in classes.json */
export function getWeekdayName(date: Date): Day {
  return WEEKDAYS[JS_DAY_TO_INDEX[date.getDay()]]
}

/**
 * Compute the next occurrence of each class relative to `now`, sort soonest
 * first, return the first `limit`. Classes are stored with a weekday name and
 * HH:MM startTime, so we find the next calendar date that matches.
 * Returns a NEW array — never mutates the input.
 */
export function getUpcomingClasses(
  classes: FitnessClass[],
  now: Date,
  limit: number,
): FitnessClass[] {
  const todayIndex = JS_DAY_TO_INDEX[now.getDay()]
  // Minutes since midnight for the current time
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  function minutesUntil(cls: FitnessClass): number {
    const clsDayIndex = WEEKDAYS.indexOf(cls.day)
    const [h, m] = cls.startTime.split(':').map(Number)
    const clsMinutes = h * 60 + m

    let daysAhead = clsDayIndex - todayIndex
    if (daysAhead < 0) daysAhead += 7
    // Same day but time has already passed → push to next week
    if (daysAhead === 0 && clsMinutes <= nowMinutes) daysAhead = 7

    return daysAhead * 24 * 60 + clsMinutes
  }

  return [...classes]
    .sort((a, b) => minutesUntil(a) - minutesUntil(b))
    .slice(0, limit)
}

/** Number of classes scheduled on a given weekday */
export function countClassesOnDay(classes: FitnessClass[], dayName: Day): number {
  return classes.filter((c) => c.day === dayName).length
}

/** Map of class type → count of classes of that type */
export function countClassesByType(classes: FitnessClass[]): Record<ClassType, number> {
  const counts = {} as Record<ClassType, number>
  for (const cls of classes) {
    counts[cls.type] = (counts[cls.type] ?? 0) + 1
  }
  return counts
}
