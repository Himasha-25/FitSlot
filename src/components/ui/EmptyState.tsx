import { Button } from './Button'

export interface EmptyStateProps {
  title: string
  message?: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="text-center py-5">
      <span style={{ fontSize: '3rem' }} aria-hidden="true">📭</span>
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
