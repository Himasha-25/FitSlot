import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { FitnessClass } from '../types'
import { classesService } from '../services/classesService'
import { bookingService } from '../services/bookingService'

// Stable query key factory — keeps invalidation calls consistent
export const classKeys = {
  all: ['classes'] as const,
  detail: (id: string) => ['classes', id] as const,
}

export function useClasses() {
  return useQuery({
    queryKey: classKeys.all,
    queryFn: () => classesService.getAll(),
  })
}

export function useClass(id: string) {
  return useQuery({
    queryKey: classKeys.detail(id),
    queryFn: () => classesService.getById(id),
    enabled: Boolean(id),
  })
}

export function useCreateClass() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<FitnessClass, 'id'>) => classesService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: classKeys.all }),
  })
}

export function useUpdateClass() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<FitnessClass, 'id'>> }) =>
      classesService.update(id, data),
    onSuccess: (updated) => {
      // Invalidate both the list and the specific detail cache
      qc.invalidateQueries({ queryKey: classKeys.all })
      qc.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
    },
  })
}

export function useDeleteClass() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => classesService.remove(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: classKeys.all })
      // Remove the stale detail entry immediately rather than waiting for GC
      qc.removeQueries({ queryKey: classKeys.detail(id) })
    },
  })
}

export function useBookClass() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (classId: string) => bookingService.bookClass(classId),
    // Invalidate list so enrolled counts re-render everywhere
    onSuccess: () => qc.invalidateQueries({ queryKey: classKeys.all }),
  })
}

export function useCancelBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (classId: string) => bookingService.cancelBooking(classId),
    onSuccess: () => qc.invalidateQueries({ queryKey: classKeys.all }),
  })
}
