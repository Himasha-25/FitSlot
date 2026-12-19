/**
 * DEV ONLY — remove before final submission.
 * Accessible at /#/components (not linked in nav).
 * Shows every component and its variants for evidence screenshots.
 */
import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { FormField } from '../components/ui/FormField'
import { StatusBadge } from '../components/ui/StatusBadge'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h2 className="h5 pb-2 border-bottom mb-4">{title}</h2>
      <div className="d-flex flex-wrap gap-3 align-items-start">
        {children}
      </div>
    </section>
  )
}

export default function ComponentsPage() {
  const [loading, setLoading] = useState(false)

  return (
    <>
      <h1 className="mb-5">
        Component Showcase{' '}
        <span className="fs-6 text-muted">(dev only)</span>
      </h1>

      <Section title="Button — variants">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="primary" disabled>Disabled</Button>
        <Button
          variant="primary"
          loading={loading}
          onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 2000) }}
        >
          {loading ? 'Loading…' : 'Click to load'}
        </Button>
      </Section>

      <Section title="Button — sizes">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button fullWidth>Full width</Button>
      </Section>

      <Section title="FormField">
        <div style={{ width: '100%', maxWidth: 360 }}>
          <FormField id="demo-text" label="Text input" hint="This is a hint" />
          <FormField id="demo-req" label="Required field" required />
          <FormField id="demo-err" label="With error" error="This field is required" defaultValue="bad input" />
        </div>
      </Section>

      <Section title="StatusBadge">
        <StatusBadge enrolled={5}  capacity={20} />
        <StatusBadge enrolled={18} capacity={20} />
        <StatusBadge enrolled={20} capacity={20} />
      </Section>

      <Section title="LoadingSpinner — sizes">
        <LoadingSpinner size="sm" />
        <LoadingSpinner size="md" />
        <LoadingSpinner size="lg" />
      </Section>

      <Section title="EmptyState">
        <div className="w-100 border rounded p-3">
          <EmptyState
            title="No classes match your filters"
            message="Try adjusting or clearing your filters."
            actionLabel="Clear filters"
            onAction={() => alert('Clear filters clicked')}
          />
        </div>
        <div className="w-100 border rounded p-3">
          <EmptyState title="No bookings yet" message="You haven't booked any classes yet." />
        </div>
      </Section>

      <Section title="ErrorMessage">
        <ErrorMessage message="Inline error message" variant="inline" />
        <ErrorMessage message="Block error with retry" variant="block" onRetry={() => alert('retry')} />
      </Section>
    </>
  )
}
