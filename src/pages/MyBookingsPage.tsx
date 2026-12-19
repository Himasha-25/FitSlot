import { useState } from 'react'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Button } from '../components/ui/Button'
import { useNavigate } from 'react-router-dom'

export default function MyBookingsPage() {
  const navigate = useNavigate()
  const [hasError, setHasError] = useState(false)

  return (
    <>
      <h1>My Bookings</h1>

      {hasError && (
        <ErrorMessage
          message="Failed to load your bookings."
          variant="inline"
          onRetry={() => setHasError(false)}
        />
      )}

      <EmptyState
        title="No bookings yet"
        message="You haven't booked any classes. Browse the schedule and reserve your spot!"
        actionLabel="Browse classes"
        onAction={() => navigate('/classes')}
      />

      <div className="mt-5">
        <Button variant="danger" size="sm" onClick={() => setHasError((v) => !v)}>
          Toggle error
        </Button>
      </div>
    </>
  )
}
