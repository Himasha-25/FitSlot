// @vitest-environment node
import { describe, it, expect } from 'vitest'
import {
  applyEnrollmentChange,
  addBookingOptimistically,
  removeBookingOptimistically,
} from '../utils/optimistic'
import type { FitnessClass } from '../types'

function makeClass(overrides: Partial<FitnessClass> = {}): FitnessClass {
  return {
    id: 'cls-1',
    title: 'Test Class',
    type: 'Yoga',
    level: 'Beginner',
    instructor: 'Jane',
    day: 'Monday',
    startTime: '09:00',
    durationMinutes: 60,
    capacity: 10,
    enrolled: 5,
    location: 'Studio A',
    description: '',
    imageUrl: '',
    status: 'active',
    ...overrides,
  }
}

describe('applyEnrollmentChange', () => {
  it('increments enrolled by 1', () => {
    const result = applyEnrollmentChange(makeClass({ enrolled: 5 }), 1)
    expect(result.enrolled).toBe(6)
  })

  it('decrements enrolled by 1', () => {
    const result = applyEnrollmentChange(makeClass({ enrolled: 5 }), -1)
    expect(result.enrolled).toBe(4)
  })

  it('clamps at capacity — does not exceed capacity', () => {
    const result = applyEnrollmentChange(makeClass({ enrolled: 10, capacity: 10 }), 1)
    expect(result.enrolled).toBe(10)
  })

  it('clamps at 0 — does not go negative', () => {
    const result = applyEnrollmentChange(makeClass({ enrolled: 0 }), -1)
    expect(result.enrolled).toBe(0)
  })

  it('sets status to "full" when enrolled reaches capacity', () => {
    const result = applyEnrollmentChange(makeClass({ enrolled: 9, capacity: 10 }), 1)
    expect(result.status).toBe('full')
  })

  it('sets status back to "active" when enrolled drops below capacity from full', () => {
    const result = applyEnrollmentChange(makeClass({ enrolled: 10, capacity: 10, status: 'full' }), -1)
    expect(result.status).toBe('active')
  })

  it('preserves "cancelled" status unchanged', () => {
    const result = applyEnrollmentChange(makeClass({ enrolled: 5, status: 'cancelled' }), 1)
    expect(result.status).toBe('cancelled')
  })

  it('does not mutate the input object', () => {
    const original = makeClass({ enrolled: 5 })
    const originalEnrolled = original.enrolled
    applyEnrollmentChange(original, 1)
    expect(original.enrolled).toBe(originalEnrolled)
  })
})

describe('addBookingOptimistically', () => {
  it('returns a new array with the booking appended', () => {
    const result = addBookingOptimistically(['cls-1', 'cls-2'], 'cls-3')
    expect(result).toEqual(['cls-1', 'cls-2', 'cls-3'])
  })

  it('does not mutate the input array', () => {
    const original = ['cls-1']
    addBookingOptimistically(original, 'cls-2')
    expect(original).toHaveLength(1)
  })
})

describe('removeBookingOptimistically', () => {
  it('removes the matching classId', () => {
    const result = removeBookingOptimistically(['cls-1', 'cls-2', 'cls-3'], 'cls-2')
    expect(result).toEqual(['cls-1', 'cls-3'])
  })

  it('returns an equal array when classId is not present', () => {
    const original = ['cls-1', 'cls-2']
    const result = removeBookingOptimistically(original, 'cls-99')
    expect(result).toEqual(original)
    expect(result).not.toBe(original) // still a new array
  })

  it('does not mutate the input array', () => {
    const original = ['cls-1', 'cls-2']
    removeBookingOptimistically(original, 'cls-1')
    expect(original).toHaveLength(2)
  })
})
