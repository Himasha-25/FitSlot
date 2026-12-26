/**
 * Wraps React.lazy with a single retry on import failure.
 *
 * Why: after a new GitHub Pages deployment the old chunk filenames no longer
 * exist (Vite uses content hashes). A user with the old page open gets a
 * network error on the first navigation. One retry after a short delay is
 * usually enough for the browser to pick up the new manifest.
 */
import { lazy } from 'react'

type ImportFn<P> = () => Promise<{ default: React.ComponentType<P> }>

export function lazyWithRetry<P extends object>(
  importFn: ImportFn<P>,
): React.LazyExoticComponent<React.ComponentType<P>> {
  return lazy((): Promise<{ default: React.ComponentType<P> }> =>
    importFn().catch(
      () =>
        new Promise<{ default: React.ComponentType<P> }>((resolve, reject) => {
          // Wait 800 ms then try once more; if it fails again, propagate the error
          // so the nearest ErrorBoundary shows its fallback.
          setTimeout(() => importFn().then(resolve).catch(reject), 800)
        }),
    ),
  )
}
