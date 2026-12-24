import type { FitnessClass } from '../types'
import { delay } from '../utils'
import { API_URLS } from './config'
import { ClassFullError, ClassNotFoundError } from './bookingErrors'
import { useBookingStore } from '../store/bookingStore'

// In-memory store so CRUD mutations survive within a session
// (resets on page refresh — intentional for a demo app)
let cache: FitnessClass[] | null = null

async function getAll(): Promise<FitnessClass[]> {
  if (cache) return cache
  await delay()
  const res = await fetch(API_URLS.classes)
  if (!res.ok) throw new Error('Failed to load classes')
  cache = (await res.json()) as FitnessClass[]
  return cache
}

export const classesService = {
  getAll,

  async getById(id: string): Promise<FitnessClass> {
    const all = await getAll()
    const found = all.find((c) => c.id === id)
    if (!found) throw new ClassNotFoundError(id)
    return found
  },

  async create(data: Omit<FitnessClass, 'id'>): Promise<FitnessClass> {
    const all = await getAll()
    await delay()
    const newClass: FitnessClass = {
      ...data,
      id: `cls-${Date.now()}`,
    }
    cache = [...all, newClass]
    return newClass
  },

  async update(id: string, data: Partial<Omit<FitnessClass, 'id'>>): Promise<FitnessClass> {
    const all = await getAll()
    await delay()
    const index = all.findIndex((c) => c.id === id)
    if (index === -1) throw new ClassNotFoundError(id)
    const updated = { ...all[index], ...data }
    cache = all.map((c) => (c.id === id ? updated : c))
    return updated
  },

  async remove(id: string): Promise<void> {
    const all = await getAll()
    await delay()
    const index = all.findIndex((c) => c.id === id)
    if (index === -1) throw new ClassNotFoundError(id)
    cache = all.filter((c) => c.id !== id)
    // Remove any member bookings for this class so My Bookings and Home stats
    // never reference a class that no longer exists
    useBookingStore.getState().cancel(id)
  },

  /** Increment enrolled count when a member books */
  async incrementEnrolled(id: string): Promise<FitnessClass> {
    const cls = await classesService.getById(id)
    if (cls.enrolled >= cls.capacity) throw new ClassFullError()
    return classesService.update(id, {
      enrolled: cls.enrolled + 1,
      status: cls.enrolled + 1 >= cls.capacity ? 'full' : cls.status,
    })
  },

  /** Decrement enrolled count when a member cancels */
  async decrementEnrolled(id: string): Promise<FitnessClass> {
    const cls = await classesService.getById(id)
    return classesService.update(id, {
      enrolled: Math.max(0, cls.enrolled - 1),
      status: cls.status === 'full' ? 'active' : cls.status,
    })
  },
}
