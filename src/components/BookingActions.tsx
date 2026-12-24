import { useState, useEffect, useId, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { FitnessClass } from '../types'
import { useAuthStore } from '../store/authStore'
import { isSessionValid } from '../store/authStore'
import { useMyBookings } from '../hooks/useMyBookings'
import { useBookClass, useCancelBooking } from '../hooks/useBooking'
import { useQueryClient } from '@tanstack/react-query'
import { classKeys } from '../hooks/useClasses'
import { getBookingState } from '../utils/bookingRules'
import { Button } from './ui/Button'
import { ConfirmDialog } from './ui/ConfirmDialog'
import { AlreadyBookedError, ClassFullError, ClassNotFoundError } from '../services/bookingErrors'
import { formatTime } from '../utils'

export interface BookingActionsProps {
  gymClass: FitnessClass
}

type FeedbackKind = 'success' | 'error'
interface Feedback {
  kind: FeedbackKind
  message: string
}

export function BookingActions({ gymClass }: BookingActionsProps) {
  const location = useLocation()
  const descriptionId = useId()
  const queryClient = useQueryClient()

  // Read auth state with a selector — avoids re-renders on unrelated store changes
  const user = useAuthStore((s) => s.user)

  const { isBooked } = useMyBookings()
  const bookMutation = useBookClass()
  const cancelMutation = useCancelBooking()

  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  // Ref to the Cancel button so focus returns to it if the dialog is dismissed
  const cancelBtnRef = useRef<HTMLButtonElement>(null)

  // Clear feedback when the user navigates to a different class
  useEffect(() => {
    setFeedback(null)
    setConfirmOpen(false)
  }, [gymClass.id])

  // isSessionValid is a pure read — safe to call during render (no set() side effects)
  const effectiveUser = isSessionValid(user) ? user : null
  const { status, reason } = getBookingState({
    user: effectiveUser,
    gymClass,
    isBooked: isBooked(gymClass.id),
  })

  function handleBook() {
    bookMutation.mutate(gymClass.id, {
      onSuccess: () => {
        setFeedback({
          kind: 'success',
          message: `Booked! See you on ${gymClass.day} at ${formatTime(gymClass.startTime)}.`,
        })
      },
      onError: (err) => {
        // On stale-data errors, refetch so the UI corrects itself
        if (err instanceof ClassFullError || err instanceof AlreadyBookedError) {
          queryClient.invalidateQueries({ queryKey: classKeys.detail(gymClass.id) })
        }
        setFeedback({ kind: 'error', message: friendlyError(err) })
      },
    })
  }

  function handleCancel() {
    cancelMutation.mutate(gymClass.id, {
      onSuccess: () => {
        setConfirmOpen(false)
        setFeedback({ kind: 'success', message: 'Your booking has been cancelled.' })
      },
      onError: (err) => {
        setConfirmOpen(false)
        if (err instanceof ClassNotFoundError) {
          queryClient.invalidateQueries({ queryKey: classKeys.detail(gymClass.id) })
        }
        setFeedback({ kind: 'error', message: friendlyError(err) })
      },
    })
  }

  const isPending = bookMutation.isPending || cancelMutation.isPending

  return (
    <div>
      {/* Live region — announced to screen readers on every feedback change */}
      <div aria-live="polite" aria-atomic="true" className="mb-3">
        {feedback && (
          <div
            className={`alert ${feedback.kind === 'success' ? 'alert-success' : 'alert-danger'} mb-0`}
            role={feedback.kind === 'success' ? 'status' : 'alert'}
          >
            {feedback.message}
            {feedback.kind === 'error' && (
              <button
                type="button"
                className="btn-close float-end"
                aria-label="Dismiss"
                onClick={() => setFeedback(null)}
              />
            )}
          </div>
        )}
      </div>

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
            onClick={() => setConfirmOpen(true)}
          >
            Cancel booking
          </Button>

          {/* Confirm dialog — local state, not Zustand */}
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
          {/* Text alternative for the disabled state — colour is not the only signal */}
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
