import { useEffect, useRef, useState } from 'react'
import { useInView } from './useInView'
import { easeOutCubic } from '../utils/countUp'

const INITIAL_DURATION = 900
const UPDATE_DURATION  = 400

/**
 * Animates 0 → target over INITIAL_DURATION ms using rAF, triggered once
 * when the element first enters the viewport (via useInView).
 *
 * If target changes after the first animation completes, tweens from the
 * current displayed value to the new target over UPDATE_DURATION ms.
 *
 * Returns [ref, displayValue]. Attach `ref` to the container element.
 */
export function useCountUp(
  target: number,
  options?: { durationMs?: number },
): [React.RefObject<HTMLElement | null>, number] {
  const durationMs = options?.durationMs ?? INITIAL_DURATION

  const [inViewRef, inView] = useInView()

  const [value, setValue] = useState(0)

  const rafRef        = useRef<number | null>(null)
  const fromRef       = useRef(0)
  const displayedRef  = useRef(0)   // mirrors value without being a dep
  const hasAnimated   = useRef(false)

  // Keep displayedRef in sync with rendered value
  useEffect(() => { displayedRef.current = value }, [value])

  useEffect(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }

    if (!inView) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setValue(target)
      hasAnimated.current = true
      return
    }

    const isUpdate = hasAnimated.current
    const from     = isUpdate ? displayedRef.current : 0
    fromRef.current = from
    hasAnimated.current = true

    const duration = isUpdate ? UPDATE_DURATION : durationMs
    const startTime = performance.now()

    function tick(now: number) {
      const progress = Math.min((now - startTime) / duration, 1)
      const eased    = easeOutCubic(progress)
      const current  = Math.round(from + eased * (target - from))
      const clamped  = target >= from
        ? Math.max(from, Math.min(target, current))
        : Math.max(target, Math.min(from, current))
      displayedRef.current = clamped
      setValue(clamped)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = null
      }
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [inView, target, durationMs]) // eslint-disable-line react-hooks/exhaustive-deps

  return [inViewRef, value]
}
