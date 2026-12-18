import styles from './LoadingSpinner.module.css'

export interface LoadingSpinnerProps {
  label?: string
  size?: 'sm' | 'md' | 'lg'
  fullPage?: boolean
  /** forwarded to the wrapper div — lets callers pass aria-hidden */
  [key: string]: unknown
}

export default function LoadingSpinner({
  label = 'Loading...',
  size = 'md',
  fullPage = false,
  ...rest
}: LoadingSpinnerProps) {
  const wrapperClass = [
    styles.wrapper,
    styles[`size-${size}`],
    fullPage ? styles.fullPage : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={wrapperClass} role="status" {...rest}>
      <div className={styles.spinner} />
      {/* Visually hidden label for screen readers */}
      {label && <span className="sr-only">{label}</span>}
    </div>
  )
}
