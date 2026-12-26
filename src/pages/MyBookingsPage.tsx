import { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useClasses } from '../hooks/useClasses'
import { useMyBookings } from '../hooks/useMyBookings'
import { useCancelBooking } from '../hooks/useBooking'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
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

export default function MyBookingsPage() {
  useDocumentTitle('My bookings | FitSlot')

  const navigate = useNavigate()
  const { success, error } = useToast()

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

  // Ref for focus management after a card is removed
  const h1Ref = useRef<HTMLHeadingElement>(null)

  // Track previous count to detect when a card disappears
  const prevCountRef = useRef(bookedClasses.length)
  useEffect(() => {
    if (bookedClasses.length < prevCountRef.current) {
      // A card was removed — move focus to h1 so keyboard/SR users aren't stranded
      h1Ref.current?.focus()
    }
    prevCountRef.current = bookedClasses.length
  }, [bookedClasses.length])

  function openDialog(cls: FitnessClass) {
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
        success(`Your booking for ${title} has been cancelled.`)
      },
      onError: (err) => {
        closeDialog()
        error(friendlyError(err))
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
