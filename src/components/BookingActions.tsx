import { useEffect, useId, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { FitnessClass } from '../types'
import { useAuthStore } from '../store/authStore'
import { isSessionValid } from '../store/authStore'
import { useMyBookings } from '../hooks/useMyBookings'
import { useBookClass, useCancelBooking } from '../hooks/useBooking'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../hooks/queryKeys'
import { getBookingState } from '../utils/bookingRules'
import { Button } from './ui/Button'
import { ConfirmDialog } from './ui/ConfirmDialog'
import { AlreadyBookedError, ClassFullError, ClassNotFoundError } from '../services/bookingErrors'
import { formatTime } from '../utils'
import { useState } from 'react'

export interface BookingActionsProps {
  gymClass: FitnessClass
}

export function BookingActions({ gymClass }: BookingActionsProps) {
  const location = useLocation()
  const descriptionId = useId()
  const queryClient = useQueryClient()

  const user = useAuthStore((s) => s.user)

  const { isBooked } = useMyBookings()
  const bookMutation   = useBookClass()
  const cancelMutation = useCancelBooking()

  const [confirmOpen, setConfirmOpen] = useState(false)
  const cancelBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setConfirmOpen(false)
  }, [gymClass.id])

  const effectiveUser = isSessionValid(user) ? user : null
  const { status, reason } = getBookingState({
    user: effectiveUser,
    gymClass,
    isBooked: isBooked(gymClass.id),
  })

  function handleBook() {
    bookMutation.mutate(gymClass.id, {
      onError: (err) => {
        // Refetch on stale-data errors so the UI corrects itself
        if (err instanceof ClassFullError || err instanceof AlreadyBookedError) {
          queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(gymClass.id) })
        }
      },
    })
  }

  function handleCancel() {
    cancelMutation.mutate(gymClass.id, {
      onSuccess: () => setConfirmOpen(false),
      onError: (err) => {
        setConfirmOpen(false)
        if (err instanceof ClassNotFoundError) {
          queryClient.invalidateQueries({ queryKey: queryKeys.classes.detail(gymClass.id) })
        }
      },
    })
  }

  const isPending = bookMutation.isPending || cancelMutation.isPending

  return (
    <div>
      {status === 'guest' && (
        <Link
          to="/login"
          state={{ from: location }}
          className="btn btn-primary"
        >
          Log in to book
        </Link>
      )}

      {status === 'admin' && (
        <p className="text-muted small mb-0">{reason}</p>
      )}

      {status === 'available' && (
        <Button
          variant="primary"
          loading={bookMutation.isPending}
          disabled={isPending}
          aria-busy={isPending}
          onClick={handleBook}
        >
          Book this class
        </Button>
      )}

      {status === 'booked' && (
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className="badge text-bg-success fs-6 px-3 py-2">
            <i className="bi bi-check-circle me-1" aria-hidden="true" />
            You&apos;re booked
          </span>
          <Button
            ref={cancelBtnRef}
            variant="outline-danger"
            loading={cancelMutation.isPending}
            disabled={isPending}
            aria-busy={isPending}
            onClick={() => setConfirmOpen(true)}
          >
            Cancel booking
          </Button>

          <ConfirmDialog
            open={confirmOpen}
            title="Cancel your booking?"
            message={`You will give up your spot in ${gymClass.title} on ${gymClass.day} at ${formatTime(gymClass.startTime)}.`}
            confirmLabel="Yes, cancel booking"
            cancelLabel="Keep booking"
            variant="danger"
            loading={cancelMutation.isPending}
            onConfirm={handleCancel}
            onCancel={() => setConfirmOpen(false)}
          />
        </div>
      )}

      {status === 'full' && (
        <div>
          <Button
            variant="secondary"
            disabled
            aria-describedby={descriptionId}
          >
            Class full
          </Button>
          <p id={descriptionId} className="small text-muted mt-2 mb-0">
            <i className="bi bi-x-circle me-1" aria-hidden="true" />
            {reason}
          </p>
        </div>
      )}
    </div>
  )
}

/** Maps typed service errors to user-friendly messages */
function friendlyError(err: unknown): string {
  if (err instanceof AlreadyBookedError) return 'You have already booked this class.'
  if (err instanceof ClassFullError) return 'Sorry, this class filled up while you were looking.'
  if (err instanceof ClassNotFoundError) return 'This class could not be found. It may have been removed.'
  if (err instanceof Error) return err.message
  return 'Something went wrong. Please try again.'
}

// Keep for potential future use by callers
export { friendlyError }
