import { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClasses } from '../hooks/useClasses'
import { useMyBookings } from '../hooks/useMyBookings'
import { useCancelBooking } from '../hooks/useBooking'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ClassCard } from '../components/ClassCard'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { Button } from '../components/ui/Button'
import { getBookedClasses, minutesUntilClass } from '../utils/bookingList'
import { ClassNotFoundError, NoBookingError } from '../services/bookingErrors'
import { formatTime } from '../utils'
import type { FitnessClass } from '../types'

type FeedbackKind = 'success' | 'error'
interface Feedback { kind: FeedbackKind; message: string }

export default function MyBookingsPage() {
  useDocumentTitle('My bookings | FitSlot')

  const navigate = useNavigate()

  const { data: allClasses, isLoading, isError, refetch } = useClasses()
  const { bookedIds } = useMyBookings()
  const cancelMutation = useCancelBooking()

  // Stable reference point for sorting — never changes while the page is mounted
  const [now] = useState(() => new Date())

  // Derive sorted booked classes — no extra state, no useEffect
  const bookedClasses = useMemo(
    () => getBookedClasses(bookedIds, allClasses ?? [], now),
    [bookedIds, allClasses, now],
  )

  // Dialog state — one instance at page level, not per card
  const [classToCancel, setClassToCancel] = useState<FitnessClass | null>(null)

  // Inline feedback alert
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  // Refs for focus management after a card is removed
  const h1Ref = useRef<HTMLHeadingElement>(null)
  const successAlertRef = useRef<HTMLDivElement>(null)

  // Clear feedback when leaving the page
  useEffect(() => () => setFeedback(null), [])

  // After feedback appears, move focus to the alert so keyboard/SR users know
  useEffect(() => {
    if (feedback?.kind === 'success') {
      successAlertRef.current?.focus()
    }
  }, [feedback])

  function openDialog(cls: FitnessClass) {
    setFeedback(null)
    setClassToCancel(cls)
  }

  function closeDialog() {
    setClassToCancel(null)
  }

  function handleConfirmCancel() {
    if (!classToCancel) return

    const { id, title } = classToCancel

    cancelMutation.mutate(id, {
      onSuccess: () => {
        closeDialog()
        setFeedback({
          kind: 'success',
          message: `Your booking for ${title} has been cancelled.`,
        })
        // If the list is now empty, focus the h1 so the user isn't stranded
        // (bookedClasses will update on next render via Zustand + query invalidation)
      },
      onError: (err) => {
        closeDialog()
        setFeedback({ kind: 'error', message: friendlyError(err) })
        // Refetch so the UI reflects the real server state
        refetch()
      },
    })
  }

  // ── Render states ──────────────────────────────────────────────────────────

  if (isLoading) return <LoadingSpinner label="Loading your bookings…" />

  if (isError) {
    return (
      <ErrorMessage
        message="Failed to load classes. Please try again."
        variant="block"
        onRetry={() => refetch()}
      />
    )
  }

  const count = bookedClasses.length
  const summaryText = count === 1 ? 'You have 1 booked class' : `You have ${count} booked classes`

  return (
    <>
      {/* tabIndex={-1} so we can programmatically focus h1 after last card removed */}
      <h1 ref={h1Ref} tabIndex={-1} className="mb-1">My Bookings</h1>

      {/* Live region: updates whenever the count changes */}
      <p aria-live="polite" className="text-muted mb-4">
        {summaryText}
      </p>

      {/* Inline feedback alert */}
      {feedback && (
        <div
          ref={feedback.kind === 'success' ? successAlertRef : undefined}
          className={`alert ${feedback.kind === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center justify-content-between mb-4`}
          role={feedback.kind === 'success' ? 'status' : 'alert'}
          tabIndex={-1}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            className="btn-close ms-3"
            aria-label="Dismiss"
            onClick={() => setFeedback(null)}
          />
        </div>
      )}

      {count === 0 ? (
        <EmptyState
          title="No bookings yet"
          message="You haven't booked any classes. Browse the schedule and reserve your spot!"
          actionLabel="Browse classes"
          onAction={() => navigate('/classes')}
        />
      ) : (
        <>
          <h2 className="visually-hidden">Your booked classes</h2>

          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {bookedClasses.map((cls) => {
              const nextLabel = nextSessionLabel(cls, now)

              return (
                <div key={cls.id} className="col">
                  <ClassCard
                    gymClass={cls}
                    actions={
                      <div className="d-flex flex-column gap-1 w-100">
                        {nextLabel && (
                          <p className="small text-muted mb-0">
                            <i className="bi bi-clock me-1" aria-hidden="true" />
                            {nextLabel}
                          </p>
                        )}
                        <Button
                          variant="outline-danger"
                          size="sm"
                          aria-label={`Cancel booking for ${cls.title}`}
                          onClick={() => openDialog(cls)}
                        >
                          <i className="bi bi-x-circle me-1" aria-hidden="true" />
                          Cancel booking
                        </Button>
                      </div>
                    }
                  />
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Single ConfirmDialog instance — controlled by classToCancel */}
      <ConfirmDialog
        open={classToCancel !== null}
        title="Cancel your booking?"
        message={
          classToCancel
            ? `You will give up your spot in ${classToCancel.title} on ${classToCancel.day} at ${formatTime(classToCancel.startTime)}.`
            : ''
        }
        confirmLabel="Yes, cancel booking"
        cancelLabel="Keep booking"
        variant="danger"
        loading={cancelMutation.isPending}
        onConfirm={handleConfirmCancel}
        onCancel={closeDialog}
      />
    </>
  )
}

/** "Next session: Monday 7:00 AM" — derived, never stored in state */
function nextSessionLabel(cls: FitnessClass, now: Date): string {
  const mins = minutesUntilClass(cls, now)
  const daysAhead = Math.floor(mins / (24 * 60))

  if (daysAhead === 0) return `Next session: Today ${formatTime(cls.startTime)}`
  if (daysAhead === 1) return `Next session: Tomorrow ${formatTime(cls.startTime)}`
  return `Next session: ${cls.day} ${formatTime(cls.startTime)}`
}

/** Maps typed service errors to user-friendly messages */
function friendlyError(err: unknown): string {
  if (err instanceof NoBookingError) return 'No booking was found to cancel. The page will refresh.'
  if (err instanceof ClassNotFoundError) return 'This class could not be found. It may have been removed.'
  if (err instanceof Error) return err.message
  return 'Something went wrong. Please try again.'
}
