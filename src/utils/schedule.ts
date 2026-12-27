import type { Day, FitnessClass } from '../types'
import { CLASS_DAYS } from './classFilters'
import { getWeekdayName } from './homeStats'

/** Group all classes by day; every day key is always present (empty array if none). */
export function groupClassesByDay(classes: FitnessClass[]): Record<Day, FitnessClass[]> {
  const groups = Object.fromEntries(CLASS_DAYS.map((d) => [d, [] as FitnessClass[]])) as Record<Day, FitnessClass[]>
  for (const cls of classes) {
    groups[cls.day] = [...groups[cls.day], cls]
  }
  // Sort each day's classes by startTime (HH:MM lexicographic — safe for 24h)
  for (const day of CLASS_DAYS) {
    groups[day] = [...groups[day]].sort((a, b) => a.startTime.localeCompare(b.startTime))
  }
  return groups
}

/** Today's weekday name matching the Day strings in classes.json. */
export function getDefaultDay(now: Date): Day {
  return getWeekdayName(now)
}

const SHORT_LABELS: Record<Day, string> = {
  Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed', Thursday: 'Thu',
  Friday: 'Fri', Saturday: 'Sat', Sunday: 'Sun',
}

export function getDayShortLabel(day: Day): string {
  return SHORT_LABELS[day]
}

/**
 * Returns the next day (after `current`) that has at least one class,
 * wrapping from Sunday back to Monday. Returns null if all days are empty.
 */
export function findNextDayWithClasses(
  groups: Record<Day, FitnessClass[]>,
  current: Day,
): Day | null {
  const idx = CLASS_DAYS.indexOf(current)
  for (let i = 1; i <= CLASS_DAYS.length; i++) {
    const next = CLASS_DAYS[(idx + i) % CLASS_DAYS.length]
    if (groups[next].length > 0) return next
  }
  return null
}
