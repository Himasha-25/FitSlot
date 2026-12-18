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
    <section style={{ marginBottom: 'var(--space-12)' }}>
      <h2 style={{ marginBottom: 'var(--space-4)', borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)' }}>
        {title}
      </h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', alignItems: 'flex-start' }}>
        {children}
      </div>
    </section>
  )
}

export default function ComponentsPage() {
  const [loading, setLoading] = useState(false)

  return (
    <main className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <h1 style={{ marginBottom: 'var(--space-8)' }}>Component Showcase <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>(dev only)</span></h1>

      {/* ── Button ── */}
      <Section title="Button — variants">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="primary" disabled>Disabled</Button>
        <Button variant="primary" loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 2000) }}>
          {loading ? 'Loading…' : 'Click to load'}
        </Button>
      </Section>

      <Section title="Button — sizes">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button fullWidth>Full width</Button>
      </Section>

      {/* ── FormField ── */}
      <Section title="FormField">
        <div style={{ width: '100%', maxWidth: 360 }}>
          <FormField id="demo-text" label="Text input" hint="This is a hint" />
          <FormField id="demo-req" label="Required field" required />
          <FormField id="demo-err" label="With error" error="This field is required" defaultValue="bad input" />
        </div>
      </Section>

      {/* ── StatusBadge ── */}
      <Section title="StatusBadge">
        <StatusBadge enrolled={5}  capacity={20} />
        <StatusBadge enrolled={18} capacity={20} />
        <StatusBadge enrolled={20} capacity={20} />
      </Section>

      {/* ── LoadingSpinner ── */}
      <Section title="LoadingSpinner — sizes">
        <LoadingSpinner size="sm" />
        <LoadingSpinner size="md" />
        <LoadingSpinner size="lg" />
      </Section>

      {/* ── EmptyState ── */}
      <Section title="EmptyState">
        <div style={{ width: '100%', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <EmptyState
            title="No classes match your filters"
            message="Try adjusting or clearing your filters."
            actionLabel="Clear filters"
            onAction={() => alert('Clear filters clicked')}
          />
        </div>
        <div style={{ width: '100%', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <EmptyState title="No bookings yet" message="You haven't booked any classes yet." />
        </div>
      </Section>

      {/* ── ErrorMessage ── */}
      <Section title="ErrorMessage">
        <ErrorMessage message="Inline error message" variant="inline" />
        <ErrorMessage message="Block error with retry" variant="block" onRetry={() => alert('retry')} />
      </Section>
    </main>
  )
}
