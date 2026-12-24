import { Button } from './Button'

export interface EmptyStateProps {
  title: string
  message?: string
  actionLabel?: string
  onAction?: () => void
  /** Bootstrap-icons class name for the icon. Defaults to bi-inbox. */
  icon?: string
}

export function EmptyState({ title, message, actionLabel, onAction, icon = 'bi-inbox' }: EmptyStateProps) {
  return (
    <div className="text-center py-5">
      <i className={`bi ${icon} text-secondary`} style={{ fontSize: '3rem' }} aria-hidden="true" />
      <h2 className="h5 mt-3">{title}</h2>
      {message && <p className="text-muted">{message}</p>}
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
