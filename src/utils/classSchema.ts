import { z } from 'zod'
import { CLASS_TYPES, CLASS_LEVELS, CLASS_DAYS } from './classFilters'
import type { ClassType, ClassLevel, Day } from '../types'

// startTime is stored as "HH:MM" 24-hour (e.g. "07:00").
// <input type="time"> also produces "HH:MM", so no conversion is needed.
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

// Build typed enum schemas from the constant arrays
const typeSchema  = z.enum(CLASS_TYPES  as [ClassType,  ...ClassType[]])
const levelSchema = z.enum(CLASS_LEVELS as [ClassLevel, ...ClassLevel[]])
const daySchema   = z.enum(CLASS_DAYS   as [Day,        ...Day[]])

const baseSchema = z.object({
  title:           z.string().trim().min(3, 'Title must be at least 3 characters').max(60, 'Title must be 60 characters or fewer'),
  instructor:      z.string().trim().min(2, 'Instructor name must be at least 2 characters').max(50, 'Instructor name must be 50 characters or fewer'),
  type:            typeSchema.or(z.literal('')).refine((v): v is ClassType => v !== '', { message: 'Please choose a class type' }),
  level:           levelSchema.or(z.literal('')).refine((v): v is ClassLevel => v !== '', { message: 'Please choose a level' }),
  day:             daySchema.or(z.literal('')).refine((v): v is Day => v !== '', { message: 'Please choose a day' }),
  startTime:       z.string().regex(TIME_RE, 'Enter a time in HH:MM format (e.g. 07:00)'),
  durationMinutes: z.coerce.number({ error: 'Duration must be a number' })
    .int('Duration must be a whole number')
    .min(15, 'Duration must be at least 15 minutes')
    .max(180, 'Duration cannot exceed 180 minutes'),
  capacity:        z.coerce.number({ error: 'Capacity must be a number' })
    .int('Capacity must be a whole number')
    .min(1, 'Capacity must be at least 1')
    .max(100, 'Capacity cannot exceed 100'),
  location:        z.string().trim().min(2, 'Location must be at least 2 characters').max(40, 'Location must be 40 characters or fewer'),
  description:     z.string().trim().min(20, 'Description must be at least 20 characters').max(500, 'Description must be 500 characters or fewer'),
  imageUrl:        z.string().url('Enter a full image link starting with https://'),
})

export type ClassFormValues = {
  title: string
  instructor: string
  type: ClassType
  level: ClassLevel
  day: Day
  startTime: string
  durationMinutes: number
  capacity: number
  location: string
  description: string
  imageUrl: string
}

/**
 * Factory that adds the cross-field capacity ≥ enrolled rule.
 * Pass minCapacity=1 for create, enrolled for edit.
 */
export function createClassFormSchema(minCapacity: number) {
  return baseSchema.refine(
    (v) => v.capacity >= minCapacity,
    {
      path: ['capacity'],
      message:
        minCapacity > 1
          ? `Capacity cannot be lower than the ${minCapacity} members already booked`
          : 'Capacity must be at least 1',
    },
  )
}
