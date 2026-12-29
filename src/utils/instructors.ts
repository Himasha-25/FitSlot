import type { FitnessClass, ClassType, Day } from '../types'
import { CLASS_DAYS, CLASS_TYPES } from './classFilters'

export interface Instructor {
  name: string
  initials: string
  classCount: number
  types: ClassType[]
  days: Day[]
  levels: FitnessClass['level'][]
  nextOpenSpots: number
}

/** Count distinct trainers who teach each class type, including zero-count types. */
export function countTrainersByType(instructors: readonly Instructor[]): Record<ClassType, number> {
  const counts = Object.fromEntries(
    CLASS_TYPES.map((type) => [type, 0]),
  ) as Record<ClassType, number>

  for (const instructor of instructors) {
    for (const type of instructor.types) counts[type] += 1
  }

  return counts
}

/** Two-letter initials from a full name. Handles one-word names and extra spaces. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Stable hash → index in [0, paletteSize). Same name always returns same index. */
export function getAvatarColorIndex(name: string, paletteSize: number): number {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  }
  return hash % paletteSize
}

/** Group classes by instructor name, return sorted A-Z. Does not mutate input. */
export function getInstructors(classes: readonly FitnessClass[]): Instructor[] {
  const map = new Map<string, {
    types: Set<ClassType>
    days: Set<Day>
    levels: Set<FitnessClass['level']>
    classCount: number
    openSpots: number
  }>()

  for (const c of classes) {
    const key = c.instructor.trim()
    if (!map.has(key)) {
      map.set(key, { types: new Set(), days: new Set(), levels: new Set(), classCount: 0, openSpots: 0 })
    }
    const entry = map.get(key)!
    entry.types.add(c.type)
    entry.days.add(c.day)
    entry.levels.add(c.level)
    entry.classCount += 1
    entry.openSpots += Math.max(0, c.capacity - c.enrolled)
  }

  return Array.from(map.entries())
    .map(([name, entry]) => ({
      name,
      initials: getInitials(name),
      classCount: entry.classCount,
      types: [...entry.types].sort(),
      days: CLASS_DAYS.filter((d) => entry.days.has(d)),
      levels: [...entry.levels],
      nextOpenSpots: entry.openSpots,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}
