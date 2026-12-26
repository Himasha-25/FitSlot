import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { classesService } from '../services/classesService'
import { useBookingStore } from '../store/bookingStore'
import type { FitnessClass } from '../types'

// Query key factory — keeps keys consistent across hooks
export const classKeys = {
  all: ['classes'] as const,
  detail: (id: string) => ['classes', id] as const,
}

/** Fetch all classes */
export function useClasses() {
  return useQuery({
    queryKey: classKeys.all,
    queryFn: () => classesService.getAll(),
  })
}

/** Fetch a single class by id */
export function useClass(id: string) {
  return useQuery({
    queryKey: classKeys.detail(id),
    queryFn: () => classesService.getById(id),
    enabled: !!id,
  })
}

/** Admin: create a new class — caller shows the success/error toast */
export function useCreateClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: Omit<FitnessClass, 'id'>) => classesService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.all })
    },
  })
}

/** Admin: update an existing class — caller shows the success/error toast */
export function useUpdateClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<FitnessClass, 'id'>> }) =>
      classesService.update(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
    },
  })
}

/** Admin: delete a class — caller shows the success/error toast */
export function useDeleteClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => classesService.remove(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] })
    },
  })
}

/** Member: book a class — caller shows the success/error toast */
export function useBookClass() {
  const queryClient = useQueryClient()
  const book = useBookingStore((s) => s.book)

  return useMutation({
    mutationFn: (id: string) => classesService.incrementEnrolled(id),
    onSuccess: (updated) => {
      book(updated.id)
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
    },
  })
}

/** Member: cancel a booking — caller shows the success/error toast */
export function useCancelClass() {
  const queryClient = useQueryClient()
  const cancel = useBookingStore((s) => s.cancel)

  return useMutation({
    mutationFn: (id: string) => classesService.decrementEnrolled(id),
    onSuccess: (updated) => {
      cancel(updated.id)
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
    },
  })
}
