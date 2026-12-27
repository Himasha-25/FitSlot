export type ClassType = 'Yoga' | 'HIIT' | 'Pilates' | 'Spin' | 'Strength' | 'Zumba'
export type ClassLevel = 'Beginner' | 'Intermediate' | 'Advanced'
export type ClassStatus = 'active' | 'cancelled' | 'full'
export type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'

export interface FitnessClass {
  id: string
  title: string
  type: ClassType
  level: ClassLevel
  instructor: string
  day: Day
  startTime: string        // "HH:MM" 24h
  durationMinutes: number
  capacity: number
  enrolled: number
  location: string
  description: string
  imageUrl: string
  status: ClassStatus
}

export type UserRole = 'member' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  password: string         // plain text — demo only, never do this in production
  role: UserRole
  bookings: string[]       // array of FitnessClass ids
}

// Shape stored in Zustand / localStorage after login (no password)
export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  token: string            // fake JWT-like string
  expiresAt: number        // Unix ms timestamp
}

export interface ClassFilters {
  search: string
  type: ClassType | ''
  level: ClassLevel | ''
  day: Day | ''
  sortBy: 'title' | 'startTime' | 'enrolled'
  sortDir: 'asc' | 'desc'
}

export interface BookingState {
  bookedIds: string[]
}

export type { Instructor } from '../utils/instructors'
