import type { FitnessClass, ClassType, ClassLevel, Day } from '../types'

// ── Option lists ─────────────────────────────────────────────────────────────

export const CLASS_TYPES: ClassType[] = ['Yoga', 'HIIT', 'Pilates', 'Spin', 'Strength', 'Zumba']

export const CLASS_TYPE_ICONS: Record<ClassType, string> = {
  Yoga: 'bi-peace',
  HIIT: 'bi-lightning-charge',
  Pilates: 'bi-person-arms-up',
  Spin: 'bi-bicycle',
  Strength: 'bi-trophy',
  Zumba: 'bi-music-note-beamed',
}
export const CLASS_LEVELS: ClassLevel[] = ['Beginner', 'Intermediate', 'Advanced']
export const CLASS_DAYS: Day[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
]

// ── Sort key type ─────────────────────────────────────────────────────────────

export type SortKey = 'time' | 'title' | 'spotsLeft'

// ── Filter params ─────────────────────────────────────────────────────────────

export interface FilterParams {
  search: string
  type: ClassType | ''
  level: ClassLevel | ''
  day: Day | ''
}

// ── Paginate result ───────────────────────────────────────────────────────────

export interface PaginateResult<T> {
  items: T[]
  totalPages: number
  currentPage: number
}

// ── Day order for time sort ───────────────────────────────────────────────────

const DAY_ORDER: Record<Day, number> = {
  Monday: 0, Tuesday: 1, Wednesday: 2, Thursday: 3,
  Friday: 4, Saturday: 5, Sunday: 6,
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Filter a class list by search text and/or exact type/level/day.
 * Empty string / '' means "no filter" for that field.
 */
export function filterClasses(
  classes: FitnessClass[],
  { search, type, level, day }: FilterParams,
): FitnessClass[] {
  const q = search.trim().toLowerCase()

  return classes.filter((c) => {
    if (q && !c.title.toLowerCase().includes(q) &&
              !c.instructor.toLowerCase().includes(q) &&
              !c.type.toLowerCase().includes(q)) return false
    if (type  && c.type  !== type)  return false
    if (level && c.level !== level) return false
    if (day   && c.day   !== day)   return false
    return true
  })
}

/**
 * Sort a class list by the given key. Returns a NEW array.
 */
export function sortClasses(classes: FitnessClass[], sortKey: SortKey): FitnessClass[] {
  return [...classes].sort((a, b) => {
    switch (sortKey) {
      case 'title':
        return a.title.localeCompare(b.title)

      case 'spotsLeft':
        // Most spots remaining first
        return (b.capacity - b.enrolled) - (a.capacity - a.enrolled)

      case 'time':
      default: {
        const dayDiff = DAY_ORDER[a.day] - DAY_ORDER[b.day]
        if (dayDiff !== 0) return dayDiff
        // Same day — compare HH:MM strings lexicographically (safe for 24h)
        return a.startTime.localeCompare(b.startTime)
      }
    }
  })
}

/**
 * Slice a list into a single page. Clamps `page` into [1, totalPages].
 */
export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number,
): PaginateResult<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const currentPage = Math.min(Math.max(1, page), totalPages)
  const start = (currentPage - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    totalPages,
    currentPage,
  }
}
