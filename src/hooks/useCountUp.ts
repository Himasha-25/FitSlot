import { useEffect, useRef, useState } from 'react'
import { useInView } from './useInView'
import { getCountValue } from '../utils/countUp'

const DEFAULT_DURATION = 800

/**
 * Animates from 0 → target over `durationMs` using requestAnimationFrame,
 * triggered once when the element first enters the viewport (via useInView).
 *
 * Target-change behaviour: if the target changes after the animation has
 * already completed (e.g. a booking is added), we tween from the current
 * displayed value to the new target over a short 300ms duration rather than
 * restarting from 0, avoiding a jarring flash.
 *
 * Returns [ref, displayValue]. Attach `ref` to the container element.
 */
export function useCountUp(
  target: number,
  options?: { durationMs?: number },
): [React.RefObject<HTMLElement | null>, number] {
  const durationMs = options?.durationMs ?? DEFAULT_DURATION

  const [inViewRef, inView] = useInView()

  // Displayed value — starts at 0 (or target immediately under reduced motion)
  const [value, setValue] = useState(0)

  // Track the rAF handle so we can cancel on unmount / target change
  const rafRef = useRef<number | null>(null)

  // Remember the value we were at when a new tween starts (for mid-animation
  // target changes we tween from the current display value, not from 0)
  const fromRef = useRef(0)

  // Remember the last target we animated to so we can detect real changes
  const prevTargetRef = useRef<number | null>(null)

  useEffect(() => {
    // Cancel any in-flight animation before starting a new one
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }

    // Under reduced motion or before the element is in view, jump immediately.
    // inView is already true when IO is unavailable or motion is reduced
    // (useInView handles both cases), so this also covers the no-IO path.
    if (!inView) return

    const isFirstRun = prevTargetRef.current === null
    const targetChanged = !isFirstRun && prevTargetRef.current !== target

    // On first run animate from 0; on target change tween from current value
    const from = isFirstRun ? 0 : (targetChanged ? value : 0)
    fromRef.current = from
    prevTargetRef.current = target

    // Short tween (300ms) for subsequent target changes; full duration on mount
    const duration = targetChanged ? 300 : durationMs

    // If reduced motion is active, useInView already returns inView=true and
    // skip=true, meaning the hook never attaches an observer. We still need to
    // set the final value immediately in that case.
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setValue(target)
      return
    }

    const startTime = performance.now()

    function tick(now: number) {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Interpolate between `from` and `target` using the eased progress
      const range = target - fromRef.current
      const current = Math.round(fromRef.current + getCountValue(range, progress))
      setValue(Math.max(0, Math.min(target, current)))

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    // `value` is intentionally excluded: we only want the snapshot at the
    // moment a new tween starts (captured via fromRef), not a live dependency.
  }, [inView, target, durationMs])

  return [inViewRef, value]
}
