import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { classesService } from '../services/classesService'
import { useBookingStore } from '../store/bookingStore'
import { TokenExpiredError } from '../services/bookingErrors'
import { useAuthStore } from '../store/authStore'
import { isTokenExpired } from '../utils'
import { handleMutationError } from '../utils/handleMutationError'
import { queryKeys } from './queryKeys'
import type { FitnessClass } from '../types'

function guardSession(): void {
  const { user } = useAuthStore.getState()
  if (!user || isTokenExpired(user.expiresAt, Date.now())) throw new TokenExpiredError()
}

/** @deprecated Import from queryKeys directly. Kept for backwards compatibility. */
export const classKeys = queryKeys.classes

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
    mutationFn: (data: Omit<FitnessClass, 'id'>) => { guardSession(); return classesService.create(data) },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: classKeys.all })
    },
    onError: (error) => handleMutationError(error),
  })
}

/** Admin: update an existing class — caller shows the success/error toast */
export function useUpdateClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<FitnessClass, 'id'>> }) => {
      guardSession(); return classesService.update(id, data)
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
    },
    onError: (error) => handleMutationError(error),
  })
}

/** Admin: delete a class — caller shows the success/error toast */
export function useDeleteClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => { guardSession(); return classesService.remove(id) },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings.all })
    },
    onError: (error) => handleMutationError(error),
  })
}

/** Member: book a class — caller shows the success/error toast */
export function useBookClass() {
  const queryClient = useQueryClient()
  const book = useBookingStore((s) => s.book)

  return useMutation({
    mutationFn: (id: string) => { guardSession(); return classesService.incrementEnrolled(id) },
    onSuccess: (updated) => {
      book(updated.id)
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
    },
    onError: (error) => handleMutationError(error),
  })
}

/** Member: cancel a booking — caller shows the success/error toast */
export function useCancelClass() {
  const queryClient = useQueryClient()
  const cancel = useBookingStore((s) => s.cancel)

  return useMutation({
    mutationFn: (id: string) => { guardSession(); return classesService.decrementEnrolled(id) },
    onSuccess: (updated) => {
      cancel(updated.id)
      queryClient.invalidateQueries({ queryKey: classKeys.all })
      queryClient.invalidateQueries({ queryKey: classKeys.detail(updated.id) })
    },
    onError: (error) => handleMutationError(error),
  })
}
