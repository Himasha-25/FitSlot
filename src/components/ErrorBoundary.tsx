/**
 * React Error Boundaries must be class components — the lifecycle methods
 * getDerivedStateFromError and componentDidCatch have no functional equivalent.
 *
 * What error boundaries do NOT catch:
 *   - Errors inside event handlers (use try/catch there)
 *   - Async errors (setTimeout, Promises) — handled by TanStack Query error
 *     states, inline <ErrorMessage> components, and toasts in this app
 *   - Errors thrown inside the boundary component itself
 *   - Server-side rendering errors
 */
import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from './ui/Button'
import { logError } from '../utils/logError'

type Primitive = string | number | boolean | null | undefined

export interface ErrorBoundaryProps {
  children: React.ReactNode
  /** Custom fallback renderer. Receives error + reset callback. */
  fallback?: (props: { error: Error; reset: () => void }) => React.ReactNode
  /**
   * When any value in this array changes the boundary resets automatically.
   * Typical use: resetKeys={[location.pathname]} so navigating clears the error.
   */
  resetKeys?: Primitive[]
  /** Called after componentDidCatch — use for external error reporting. */
  onError?: (error: Error, info: React.ErrorInfo) => void
  /** Called when the boundary resets (manual or via resetKeys). */
  onReset?: () => void
}

interface State {
  hasError: boolean
  error: Error | null
}

const INITIAL_STATE: State = { hasError: false, error: null }

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, State> {
  // Ref for the fallback heading so we can move focus to it
  private headingRef = React.createRef<HTMLHeadingElement>()

  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = INITIAL_STATE
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    logError(error, info)
    this.props.onError?.(error, info)
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps, prevState: State): void {
    // Move focus to the fallback heading when the error state first appears
    if (!prevState.hasError && this.state.hasError) {
      this.headingRef.current?.focus()
    }

    // Auto-reset when any resetKey value changes
    if (this.state.hasError && prevProps.resetKeys && this.props.resetKeys) {
      const changed = prevProps.resetKeys.some(
        (key, i) => key !== this.props.resetKeys![i],
      )
      if (changed) this.reset()
    }
  }

  reset = (): void => {
    this.props.onReset?.()
    this.setState(INITIAL_STATE)
  }

  render(): React.ReactNode {
    const { hasError, error } = this.state
    const { children, fallback } = this.props

    if (!hasError || !error) return children

    if (fallback) return fallback({ error, reset: this.reset })

    return (
      <div role="alert" className="text-center py-5 px-3">
        <i
          className="bi bi-exclamation-triangle-fill text-warning"
          aria-hidden="true"
          style={{ fontSize: '3rem' }}
        />
        <h1
          ref={this.headingRef}
          className="h3 mt-3"
          tabIndex={-1}
        >
          Something went wrong
        </h1>
        <p className="text-muted mb-4">
          An unexpected error occurred. Your data was not lost.
        </p>
        <div className="d-flex justify-content-center gap-3 flex-wrap">
          <Button variant="primary" onClick={this.reset}>
            Try again
          </Button>
          <Link to="/" className="btn btn-outline-secondary">
            Back to home
          </Link>
        </div>

        {/* Dev-only: collapsed error details for screenshots — never in production */}
        {import.meta.env.DEV && (
          <details className="mt-4 text-start d-inline-block" style={{ maxWidth: 600 }}>
            <summary className="text-muted small" style={{ cursor: 'pointer' }}>
              Error details (development only)
            </summary>
            <pre
              className="mt-2 p-3 bg-light border rounded small text-danger"
              style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
            >
              {error.message}
            </pre>
          </details>
        )}
      </div>
    )
  }
}
