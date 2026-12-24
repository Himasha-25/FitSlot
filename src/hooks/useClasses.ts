import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { classesService } from '../services/classesService'
import { useBookingStore } from '../store/bookingStore'
import { useUIStore } from '../store/uiStore'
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
    enabled: !!id, // don't run if id is empty
  })
}

/** Admin: create a new class */
export function useCreateClass() {
  const queryClient = useQueryClient()
  const addToast = useUIStore((s) => s.addToast)

  return useMutation({
    mutationFn: (data: Omit<FitnessClass, 'id'>) => classesService.create(data),
    onSuccess: () => {
      // Invalidate list so it refetches with the new class
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      addToast('Class created successfully', 'success')
    },
    onError: (err: Error) => addToast(err.message, 'error'),
  })
}

/** Admin: update an existing class */
export function useUpdateClass() {
  const queryClient = useQueryClient()
  const addToast = useUIStore((s) => s.addToast)

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<FitnessClass, 'id'>> }) =>
      classesService.update(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
      addToast('Class updated successfully', 'success')
    },
    onError: (err: Error) => addToast(err.message, 'error'),
  })
}

/** Admin: delete a class */
export function useDeleteClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => classesService.remove(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(id) })
      // Booking store cleanup happens in classesService.remove;
      // invalidate the my-bookings key so any TanStack Query consumers update
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] })
    },
  })
}

/** Member: book a class */
export function useBookClass() {
  const queryClient = useQueryClient()
  const book = useBookingStore((s) => s.book)
  const addToast = useUIStore((s) => s.addToast)

  return useMutation({
    mutationFn: (id: string) => classesService.incrementEnrolled(id),
    onSuccess: (updated) => {
      book(updated.id) // update Zustand booking list
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
      addToast('Class booked!', 'success')
    },
    onError: (err: Error) => addToast(err.message, 'error'),
  })
}

/** Member: cancel a booking */
export function useCancelClass() {
  const queryClient = useQueryClient()
  const cancel = useBookingStore((s) => s.cancel)
  const addToast = useUIStore((s) => s.addToast)

  return useMutation({
    mutationFn: (id: string) => classesService.decrementEnrolled(id),
    onSuccess: (updated) => {
      cancel(updated.id) // remove from Zustand booking list
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
      addToast('Booking cancelled', 'info')
    },
    onError: (err: Error) => addToast(err.message, 'error'),
  })
}
