import { describe, expect, it } from 'vitest'
import { formatTimeUntil, getNextBooking, getNextClassToday, getOpenSpots } from '../utils/liveStats'
import type { FitnessClass } from '../types'

function makeClass(overrides: Partial<FitnessClass> = {}): FitnessClass {
  return {
    id: 'flow', title: 'Morning Flow Yoga', type: 'Yoga', level: 'Beginner',
    instructor: 'Ari', day: 'Monday', startTime: '07:00', durationMinutes: 60,
    capacity: 10, enrolled: 4, location: 'Studio A', description: '', imageUrl: '', status: 'active',
    ...overrides,
  }
}

describe('liveStats', () => {
  it('finds the next class later today and skips classes already started', () => {
    const now = new Date(2026, 5, 1, 8, 30)
    const classes = [makeClass({ id: 'past', startTime: '08:00' }), makeClass({ id: 'later', startTime: '09:15' }), makeClass({ id: 'last', startTime: '12:00' })]
    expect(getNextClassToday(classes, now)?.id).toBe('later')
  })

  it('returns null at the end of today and ignores other weekdays', () => {
    const now = new Date(2026, 5, 1, 23, 59)
    expect(getNextClassToday([makeClass({ startTime: '23:59' })], now)).toBeNull()
    expect(getNextClassToday([makeClass({ day: 'Tuesday', startTime: '23:59' })], now)).toBeNull()
  })

  it('formats countdowns without negative values', () => {
    const now = new Date(2026, 5, 1, 8, 0)
    expect(formatTimeUntil(new Date(2026, 5, 1, 10, 10), now)).toBe('in 2h 10m')
    expect(formatTimeUntil(new Date(2026, 5, 1, 8, 45), now)).toBe('in 45 min')
    expect(formatTimeUntil(new Date(2026, 5, 1, 8, 0, 30), now)).toBe('starting now')
    expect(formatTimeUntil(new Date(2026, 5, 1, 7, 59), now)).toBe('starting now')
  })

  it('sums available spots without going negative', () => {
    expect(getOpenSpots([makeClass({ capacity: 10, enrolled: 4 }), makeClass({ capacity: 3, enrolled: 8 })])).toBe(6)
  })

  it('returns the soonest upcoming booked class, or null', () => {
    const now = new Date(2026, 5, 1, 8, 0)
    const classes = [makeClass({ id: 'late', startTime: '13:00' }), makeClass({ id: 'soon', startTime: '09:00' })]
    expect(getNextBooking(['late', 'soon'], classes, now)?.id).toBe('soon')
    expect(getNextBooking([], classes, now)).toBeNull()
  })
})
