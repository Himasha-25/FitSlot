/**
 * Centralised error reporter.
 * Only logs to the console in development so production builds stay silent.
 * Called from ErrorBoundary.componentDidCatch; nowhere else should use
 * console.error directly.
 */
export function logError(error: Error, info?: React.ErrorInfo): void {
  if (import.meta.env.DEV) {
    console.error('[ErrorBoundary]', error, info?.componentStack ?? '')
  }
}
