import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingService } from '../services/bookingService'
import { TokenExpiredError, AlreadyBookedError, ClassFullError, NoBookingError } from '../services/bookingErrors'
import { useAuthStore } from '../store/authStore'
import { isTokenExpired } from '../utils'
import { handleMutationError } from '../utils/handleMutationError'
import { applyEnrollmentChange, addBookingOptimistically, removeBookingOptimistically } from '../utils/optimistic'
import { getBookingState } from '../utils/bookingRules'
import { useToastStore } from '../store/toastStore'
import { queryKeys } from './queryKeys'
import type { FitnessClass } from '../types'

function guardSession(): void {
  const { user } = useAuthStore.getState()
  if (!user || isTokenExpired(user.expiresAt, Date.now())) throw new TokenExpiredError()
}

interface BookContext {
  previous: {
    classList:   FitnessClass[] | undefined
    classDetail: FitnessClass   | undefined
    myBookings:  string[]       | undefined
  }
}

/** Book a class with optimistic updates */
export function useBookClass() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string, BookContext>({
    mutationFn: (classId) => { guardSession(); return bookingService.bookClass(classId) },

    onMutate: (classId) => {
      // Snapshot
      const classList   = queryClient.getQueryData<FitnessClass[]>(queryKeys.classes.all)
      const classDetail = queryClient.getQueryData<FitnessClass>(queryKeys.classes.detail(classId))
      const myBookings  = queryClient.getQueryData<string[]>(queryKeys.myBookings.all)
      const user        = useAuthStore.getState().user

      const gymClass = classDetail ?? classList?.find((c) => c.id === classId)
      if (gymClass) {
        const { canBook } = getBookingState({
          user,
          gymClass,
          isBooked: myBookings?.includes(classId) ?? false,
        })
        if (!canBook) return Promise.resolve({ previous: { classList, classDetail, myBookings } })
      }

      // Apply optimistic changes synchronously before any await
      if (classList) {
        queryClient.setQueryData<FitnessClass[]>(
          queryKeys.classes.all,
          classList.map((c) => c.id === classId ? applyEnrollmentChange(c, 1) : c),
        )
      }
      if (classDetail) {
        queryClient.setQueryData<FitnessClass>(
          queryKeys.classes.detail(classId),
          applyEnrollmentChange(classDetail, 1),
        )
      }
      if (myBookings) {
        queryClient.setQueryData<string[]>(
          queryKeys.myBookings.all,
          addBookingOptimistically(myBookings, classId),
        )
      }

      // Cancel in-flight queries after the optimistic write (fire-and-forget)
      void Promise.all([
        queryClient.cancelQueries({ queryKey: queryKeys.classes.all }),
        queryClient.cancelQueries({ queryKey: queryKeys.classes.detail(classId) }),
        queryClient.cancelQueries({ queryKey: queryKeys.myBookings.all }),
      ])

      return Promise.resolve({ previous: { classList, classDetail, myBookings } })
    },

    onError: (error, classId, context) => {
      if (handleMutationError(error)) return

      // Rollback every snapshot
      if (context) {
        queryClient.setQueryData(queryKeys.classes.all,            context.previous.classList)
        queryClient.setQueryData(queryKeys.classes.detail(classId), context.previous.classDetail)
        queryClient.setQueryData(queryKeys.myBookings.all,          context.previous.myBookings)
      }

      // Friendly rollback toast
      const title = context?.previous.classDetail?.title
        ?? context?.previous.classList?.find((c) => c.id === classId)?.title
        ?? 'the class'

      let message: string
      if (error instanceof AlreadyBookedError) message = 'You have already booked this class.'
      else if (error instanceof ClassFullError) message = 'Sorry, this class filled up while you were looking.'
      else message = `Could not book ${title}. Your change was undone.`

      useToastStore.getState().showToast({ variant: 'error', message })
    },

    onSuccess: (_data, classId) => {
      const classList = queryClient.getQueryData<FitnessClass[]>(queryKeys.classes.all)
      const title = classList?.find((c) => c.id === classId)?.title ?? 'the class'
      useToastStore.getState().showToast({ variant: 'success', message: `Booked! You're signed up for ${title}.` })
    },

    onSettled: (_data, _error, classId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(classId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings.all })
    },
  })
}

interface CancelContext {
  previous: {
    classList:   FitnessClass[] | undefined
    classDetail: FitnessClass   | undefined
    myBookings:  string[]       | undefined
  }
}

/** Cancel a booking with optimistic updates */
export function useCancelBooking() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string, CancelContext>({
    mutationFn: (classId) => { guardSession(); return bookingService.cancelBooking(classId) },

    onMutate: (classId) => {
      // Snapshot
      const classList   = queryClient.getQueryData<FitnessClass[]>(queryKeys.classes.all)
      const classDetail = queryClient.getQueryData<FitnessClass>(queryKeys.classes.detail(classId))
      const myBookings  = queryClient.getQueryData<string[]>(queryKeys.myBookings.all)
      const user        = useAuthStore.getState().user

      const gymClass = classDetail ?? classList?.find((c) => c.id === classId)
      if (gymClass) {
        const { canCancel } = getBookingState({
          user,
          gymClass,
          isBooked: myBookings?.includes(classId) ?? false,
        })
        if (!canCancel) return Promise.resolve({ previous: { classList, classDetail, myBookings } })
      }

      // Apply optimistic changes synchronously before any await
      if (classList) {
        queryClient.setQueryData<FitnessClass[]>(
          queryKeys.classes.all,
          classList.map((c) => c.id === classId ? applyEnrollmentChange(c, -1) : c),
        )
      }
      if (classDetail) {
        queryClient.setQueryData<FitnessClass>(
          queryKeys.classes.detail(classId),
          applyEnrollmentChange(classDetail, -1),
        )
      }
      if (myBookings) {
        queryClient.setQueryData<string[]>(
          queryKeys.myBookings.all,
          removeBookingOptimistically(myBookings, classId),
        )
      }

      // Cancel in-flight queries after the optimistic write (fire-and-forget)
      void Promise.all([
        queryClient.cancelQueries({ queryKey: queryKeys.classes.all }),
        queryClient.cancelQueries({ queryKey: queryKeys.classes.detail(classId) }),
        queryClient.cancelQueries({ queryKey: queryKeys.myBookings.all }),
      ])

      return Promise.resolve({ previous: { classList, classDetail, myBookings } })
    },

    onError: (error, classId, context) => {
      if (handleMutationError(error)) return

      if (context) {
        queryClient.setQueryData(queryKeys.classes.all,            context.previous.classList)
        queryClient.setQueryData(queryKeys.classes.detail(classId), context.previous.classDetail)
        queryClient.setQueryData(queryKeys.myBookings.all,          context.previous.myBookings)
      }

      const title = context?.previous.classDetail?.title
        ?? context?.previous.classList?.find((c) => c.id === classId)?.title
        ?? 'the class'

      let message: string
      if (error instanceof NoBookingError) message = 'No booking was found to cancel. The page will refresh.'
      else message = `Could not cancel ${title}. Your change was undone.`

      useToastStore.getState().showToast({ variant: 'error', message })
    },

    onSuccess: (_data, classId) => {
      const classList = queryClient.getQueryData<FitnessClass[]>(queryKeys.classes.all)
      const title = classList?.find((c) => c.id === classId)?.title ?? 'the class'
      useToastStore.getState().showToast({ variant: 'success', message: `Your booking for ${title} has been cancelled.` })
    },

    onSettled: (_data, _error, classId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(classId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings.all })
    },
  })
}
