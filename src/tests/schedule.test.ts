import { describe, it, expect } from 'vitest'
import type { FitnessClass, Day } from '../types'
import {
  groupClassesByDay,
  getDefaultDay,
  findNextDayWithClasses,
} from '../utils/schedule'
import { CLASS_DAYS } from '../utils/classFilters'

function makeClass(overrides: Partial<FitnessClass> & { id: string; day: Day; startTime: string }): FitnessClass {
  return {
    title: 'Test Class',
    type: 'Yoga',
    level: 'Beginner',
    instructor: 'Jane Doe',
    durationMinutes: 60,
    capacity: 20,
    enrolled: 5,
    location: 'Studio A',
    description: '',
    imageUrl: '',
    status: 'active',
    ...overrides,
  }
}

const MORNING   = makeClass({ id: 'a', day: 'Monday', startTime: '07:00' })
const AFTERNOON = makeClass({ id: 'b', day: 'Monday', startTime: '13:00' })
const EVENING   = makeClass({ id: 'c', day: 'Monday', startTime: '19:30' })
const WEDNESDAY = makeClass({ id: 'd', day: 'Wednesday', startTime: '09:00' })

describe('groupClassesByDay', () => {
  it('returns all seven day keys', () => {
    const groups = groupClassesByDay([MORNING])
    expect(Object.keys(groups)).toEqual(CLASS_DAYS)
  })

  it('sorts classes within a day by start time', () => {
    const input = [EVENING, MORNING, AFTERNOON]
    const groups = groupClassesByDay(input)
    expect(groups['Monday'].map((c) => c.startTime)).toEqual(['07:00', '13:00', '19:30'])
  })

  it('leaves days with no classes as empty arrays', () => {
    const groups = groupClassesByDay([MORNING, WEDNESDAY])
    expect(groups['Tuesday']).toEqual([])
    expect(groups['Thursday']).toEqual([])
    expect(groups['Sunday']).toEqual([])
  })

  it('does not mutate the input array', () => {
    const input = [EVENING, MORNING, AFTERNOON]
    const copy = [...input]
    groupClassesByDay(input)
    expect(input).toEqual(copy)
  })
})

describe('getDefaultDay', () => {
  it('returns Monday for a known Monday date', () => {
    // 2024-01-01 is a Monday
    expect(getDefaultDay(new Date('2024-01-01'))).toBe('Monday')
  })

  it('returns Sunday for a known Sunday date', () => {
    // 2024-01-07 is a Sunday
    expect(getDefaultDay(new Date('2024-01-07'))).toBe('Sunday')
  })

  it('returns Saturday for a known Saturday date', () => {
    // 2024-01-06 is a Saturday
    expect(getDefaultDay(new Date('2024-01-06'))).toBe('Saturday')
  })
})

describe('findNextDayWithClasses', () => {
  it('wraps from Sunday to Monday', () => {
    const groups = groupClassesByDay([MORNING]) // only Monday has classes
    expect(findNextDayWithClasses(groups, 'Sunday')).toBe('Monday')
  })

  it('returns null when all days are empty', () => {
    const groups = groupClassesByDay([])
    expect(findNextDayWithClasses(groups, 'Monday')).toBeNull()
  })

  it('skips empty days and finds the next non-empty one', () => {
    const groups = groupClassesByDay([WEDNESDAY]) // only Wednesday
    expect(findNextDayWithClasses(groups, 'Monday')).toBe('Wednesday')
  })
})
