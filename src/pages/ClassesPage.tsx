import { useState } from 'react'
import { StatusBadge } from '../components/ui/StatusBadge'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { Button } from '../components/ui/Button'

// Temporary demo data — will be replaced by real useClasses hook
const DEMO_CLASSES = [
  { id: 'cls-001', title: 'Morning Flow Yoga', enrolled: 14, capacity: 20 },
  { id: 'cls-002', title: 'HIIT Blast',        enrolled: 18, capacity: 20 },
  { id: 'cls-003', title: 'Spin Express',       enrolled: 20, capacity: 20 },
]

export default function ClassesPage() {
  const [filtered, setFiltered] = useState(true)
  const [hasError, setHasError] = useState(false)

  return (
    <>
      <h1>Classes</h1>

      {hasError && (
        <ErrorMessage
          message="Could not load classes. Please check your connection."
          variant="block"
          onRetry={() => setHasError(false)}
        />
      )}

      {/* StatusBadge demo row */}
      <section className="d-flex flex-wrap gap-3 align-items-center my-4">
        <strong>Availability badges:</strong>
        <StatusBadge enrolled={14} capacity={20} />
        <StatusBadge enrolled={18} capacity={20} />
        <StatusBadge enrolled={20} capacity={20} />
      </section>

      {/* Class list */}
      <ul className="list-unstyled d-flex flex-column gap-3">
        {DEMO_CLASSES.map((c) => (
          <li
            key={c.id}
            className="d-flex justify-content-between align-items-center p-3 bg-white rounded shadow-sm"
          >
            <span>{c.title}</span>
            <StatusBadge enrolled={c.enrolled} capacity={c.capacity} />
          </li>
        ))}
      </ul>

      {filtered && (
        <EmptyState
          title="No classes match your filters"
          message="Try adjusting or clearing your filters to see more classes."
          actionLabel="Clear filters"
          onAction={() => setFiltered(false)}
        />
      )}

      <div className="mt-5 d-flex gap-3">
        <Button variant="secondary" size="sm" onClick={() => setFiltered((v) => !v)}>
          Toggle empty state
        </Button>
        <Button variant="danger" size="sm" onClick={() => setHasError((v) => !v)}>
          Toggle error
        </Button>
      </div>
    </>
  )
}
