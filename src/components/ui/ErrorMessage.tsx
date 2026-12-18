import { Button } from './Button'

export interface ErrorMessageProps {
  message: string
  variant?: 'inline' | 'block'
  onRetry?: () => void
}

export function ErrorMessage({
  message,
  variant = 'inline',
  onRetry,
}: ErrorMessageProps) {
  return (
    <div className={`error-message error-message--${variant}`} role="alert">
      <span>{message}</span>
      {onRetry && (
        <Button variant="ghost" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
