import type { FitnessClass } from '../types'
import { delay } from '../utils'

// Single source of truth for the JSON path
const CLASSES_URL = '/fitslot/data/classes.json'

// In-memory store so CRUD mutations survive within a session
// (resets on page refresh — intentional for a demo app)
let cache: FitnessClass[] | null = null

async function getAll(): Promise<FitnessClass[]> {
  if (cache) return cache
  await delay()
  const res = await fetch(CLASSES_URL)
  if (!res.ok) throw new Error('Failed to load classes')
  cache = (await res.json()) as FitnessClass[]
  return cache
}

export const classesService = {
  getAll,

  async getById(id: string): Promise<FitnessClass> {
    const all = await getAll()
    const found = all.find((c) => c.id === id)
    if (!found) throw new Error(`Class ${id} not found`)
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
    if (index === -1) throw new Error(`Class ${id} not found`)
    const updated = { ...all[index], ...data }
    cache = all.map((c) => (c.id === id ? updated : c))
    return updated
  },

  async remove(id: string): Promise<void> {
    const all = await getAll()
    await delay()
    cache = all.filter((c) => c.id !== id)
  },

  /** Increment enrolled count when a member books */
  async incrementEnrolled(id: string): Promise<FitnessClass> {
    const cls = await classesService.getById(id)
    if (cls.enrolled >= cls.capacity) throw new Error('Class is full')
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
