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
  /* inline: compact; block: full alert box */
  const cls =
    variant === 'block'
      ? 'alert alert-danger d-flex align-items-center gap-2'
      : 'alert alert-danger d-flex align-items-center gap-2 py-1 px-2 small'

  return (
    <div className={cls} role="alert">
      <span>{message}</span>
      {onRetry && (
        <Button variant="ghost" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
