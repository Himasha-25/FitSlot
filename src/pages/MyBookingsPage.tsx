import { useState } from 'react'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { useNavigate } from 'react-router-dom'

export default function MyBookingsPage() {
  const navigate = useNavigate()
  const [hasError, setHasError] = useState(false)

  return (
    <main className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <h1>My Bookings</h1>

      {/* Inline error — e.g. failed to load bookings */}
      {hasError && (
        <ErrorMessage
          message="Failed to load your bookings."
          variant="inline"
          onRetry={() => setHasError(false)}
        />
      )}

      {/* EmptyState — shown when member has no bookings yet */}
      <EmptyState
        title="No bookings yet"
        message="You haven't booked any classes. Browse the schedule and reserve your spot!"
        actionLabel="Browse classes"
        onAction={() => navigate('/classes')}
      />

      {/* Dev toggle */}
      <div style={{ marginTop: 'var(--space-8)' }}>
        <button className="btn btn--danger btn--sm" onClick={() => setHasError((v) => !v)}>
          Toggle error
        </button>
      </div>
    </main>
  )
}
