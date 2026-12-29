import { describe, it, expect } from 'vitest'
import { countTrainersByType, getInitials, getInstructors, getAvatarColorIndex } from '../utils/instructors'
import type { FitnessClass } from '../types'

// ── getInitials ───────────────────────────────────────────────────────────────

describe('getInitials', () => {
  it('returns two uppercase initials for a full name', () => {
    expect(getInitials('Sarah Mitchell')).toBe('SM')
  })

  it('returns first two chars for a one-word name', () => {
    expect(getInitials('Madonna')).toBe('MA')
  })

  it('handles extra spaces between words', () => {
    expect(getInitials('  John   Doe  ')).toBe('JD')
  })

  it('returns empty string for an empty input', () => {
    expect(getInitials('')).toBe('')
  })

  it('uses first and last word for three-word names', () => {
    expect(getInitials('Mary Jane Watson')).toBe('MW')
  })
})

// ── getAvatarColorIndex ───────────────────────────────────────────────────────

describe('getAvatarColorIndex', () => {
  it('returns a value within [0, paletteSize)', () => {
    for (const name of ['Sarah Mitchell', 'John Doe', 'A', '']) {
      const idx = getAvatarColorIndex(name, 5)
      expect(idx).toBeGreaterThanOrEqual(0)
      expect(idx).toBeLessThan(5)
    }
  })

  it('is stable — same name always returns same index', () => {
    expect(getAvatarColorIndex('Sarah Mitchell', 5)).toBe(getAvatarColorIndex('Sarah Mitchell', 5))
    expect(getAvatarColorIndex('John Doe', 6)).toBe(getAvatarColorIndex('John Doe', 6))
  })
})

// ── getInstructors ────────────────────────────────────────────────────────────

const base: Omit<FitnessClass, 'id' | 'instructor' | 'type' | 'day' | 'level' | 'capacity' | 'enrolled'> = {
  title: 'Test Class',
  startTime: '09:00',
  durationMinutes: 60,
  location: 'Studio A',
  description: '',
  imageUrl: '',
  status: 'active',
}

const classes: FitnessClass[] = [
  { ...base, id: '1', instructor: 'Sarah Mitchell', type: 'Yoga',     day: 'Monday',    level: 'Beginner',     capacity: 20, enrolled: 14 },
  { ...base, id: '2', instructor: 'Sarah Mitchell', type: 'Pilates',  day: 'Wednesday', level: 'Intermediate', capacity: 15, enrolled: 15 },
  { ...base, id: '3', instructor: 'Aaron Blake',    type: 'HIIT',     day: 'Tuesday',   level: 'Advanced',     capacity: 10, enrolled: 8  },
  { ...base, id: '4', instructor: 'Sarah Mitchell', type: 'Yoga',     day: 'Friday',    level: 'Beginner',     capacity: 20, enrolled: 20 },
]

describe('getInstructors', () => {
  it('groups classes by instructor name', () => {
    const result = getInstructors(classes)
    expect(result).toHaveLength(2)
  })

  it('sorts instructors A-Z by name', () => {
    const names = getInstructors(classes).map((i) => i.name)
    expect(names).toEqual(['Aaron Blake', 'Sarah Mitchell'])
  })

  it('merges types without duplicates', () => {
    const sarah = getInstructors(classes).find((i) => i.name === 'Sarah Mitchell')!
    expect(sarah.types).toEqual(['Pilates', 'Yoga']) // sorted
    expect(sarah.types.length).toBe(2)
  })

  it('sums open spots and never goes negative', () => {
    const sarah = getInstructors(classes).find((i) => i.name === 'Sarah Mitchell')!
    // class 1: 20-14=6, class 2: 15-15=0, class 4: 20-20=0 → total 6
    expect(sarah.nextOpenSpots).toBe(6)
  })

  it('counts classes correctly', () => {
    const sarah = getInstructors(classes).find((i) => i.name === 'Sarah Mitchell')!
    expect(sarah.classCount).toBe(3)
  })

  it('orders days in week order', () => {
    const sarah = getInstructors(classes).find((i) => i.name === 'Sarah Mitchell')!
    expect(sarah.days).toEqual(['Monday', 'Wednesday', 'Friday'])
  })

  it('does not mutate the input array', () => {
    const copy = [...classes]
    getInstructors(classes)
    expect(classes).toEqual(copy)
  })
})

describe('countTrainersByType', () => {
  it('counts trainers per type, includes zero-count types, and does not mutate', () => {
    const instructors = getInstructors(classes)
    const before = structuredClone(instructors)
    const counts = countTrainersByType(instructors)

    expect(counts).toEqual({ Yoga: 1, HIIT: 1, Pilates: 1, Spin: 0, Strength: 0, Zumba: 0 })
    expect(instructors).toEqual(before)
  })
})
