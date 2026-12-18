import { useState } from 'react'
import { StatusBadge } from '../components/ui/StatusBadge'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'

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
    <main className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <h1>Classes</h1>

      {/* Block-variant error with retry — used when data fetch fails */}
      {hasError && (
        <ErrorMessage
          message="Could not load classes. Please check your connection."
          variant="block"
          onRetry={() => setHasError(false)}
        />
      )}

      {/* StatusBadge demo row */}
      <section style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', margin: 'var(--space-6) 0' }}>
        <strong>Availability badges:</strong>
        <StatusBadge enrolled={14} capacity={20} />
        <StatusBadge enrolled={18} capacity={20} />
        <StatusBadge enrolled={20} capacity={20} />
      </section>

      {/* Class list with per-card StatusBadge */}
      <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {DEMO_CLASSES.map((c) => (
          <li key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-4)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
            <span>{c.title}</span>
            <StatusBadge enrolled={c.enrolled} capacity={c.capacity} />
          </li>
        ))}
      </ul>

      {/* EmptyState — shown when filters return no results */}
      {filtered && (
        <EmptyState
          title="No classes match your filters"
          message="Try adjusting or clearing your filters to see more classes."
          actionLabel="Clear filters"
          onAction={() => setFiltered(false)}
        />
      )}

      {/* Dev buttons to toggle demo states */}
      <div style={{ marginTop: 'var(--space-8)', display: 'flex', gap: 'var(--space-3)' }}>
        <button className="btn btn--secondary btn--sm" onClick={() => setFiltered((v) => !v)}>
          Toggle empty state
        </button>
        <button className="btn btn--danger btn--sm" onClick={() => setHasError((v) => !v)}>
          Toggle error
        </button>
      </div>
    </main>
  )
}
