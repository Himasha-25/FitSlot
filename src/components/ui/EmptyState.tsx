import { Button } from './Button'

export interface EmptyStateProps {
  title: string
  message?: string
  /** Label for the optional CTA button */
  actionLabel?: string
  /** Called when the CTA button is clicked */
  onAction?: () => void
}

export function EmptyState({ title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="empty-state">
      {/* Decorative illustration placeholder */}
      <span className="empty-state__icon" aria-hidden="true">📭</span>
      <h2 className="empty-state__title">{title}</h2>
      {message && <p className="empty-state__message">{message}</p>}
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
