import { useEffect, useRef, useState } from 'react'

/**
 * Returns [ref, inView].
 * - Unobserves after the first intersection (fire-once).
 * - Falls back to inView=true immediately when IntersectionObserver is
 *   unavailable or the user prefers reduced motion, so content is always
 *   visible without JS / in reduced-motion environments.
 */
export function useInView(): [React.RefObject<HTMLElement | null>, boolean] {
  // Determine at hook-call time whether we should skip the observer entirely.
  // window.matchMedia may be undefined in SSR/test environments.
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const noIO =
    typeof window === 'undefined' ||
    typeof window.IntersectionObserver === 'undefined'

  // If we won't animate, start as visible and never attach an observer.
  const skip = prefersReduced || noIO

  const ref = useRef<HTMLElement | null>(null)
  const [inView, setInView] = useState(skip)

  useEffect(() => {
    if (skip) return
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setInView(true)
          observer.unobserve(el) // fire-once
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [skip]) // skip is stable (computed once from window state)

  return [ref, inView]
}
