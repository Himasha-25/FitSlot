export interface LoadingSpinnerProps {
  label?: string
  size?: 'sm' | 'md' | 'lg'
  fullPage?: boolean
  /** forwarded to the wrapper — lets callers pass aria-hidden */
  [key: string]: unknown
}

export default function LoadingSpinner({
  label = 'Loading...',
  size = 'md',
  fullPage = false,
  ...rest
}: LoadingSpinnerProps) {
  /* lg needs explicit dimensions because Bootstrap only has spinner-border-sm */
  const lgStyle = size === 'lg' ? { width: '3rem', height: '3rem' } : undefined

  const spinnerClass = [
    'spinner-border',
    'text-primary',
    size === 'sm' ? 'spinner-border-sm' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const spinner = (
    <div className={spinnerClass} style={lgStyle} role="status" {...rest}>
      <span className="visually-hidden">{label || 'Loading...'}</span>
    </div>
  )

  if (fullPage) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        {spinner}
      </div>
    )
  }

  return spinner
}
