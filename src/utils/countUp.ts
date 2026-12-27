/** Cubic ease-out: fast start, decelerates to rest. t clamped to [0, 1]. */
export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t))
  return 1 - Math.pow(1 - c, 3)
}

/**
 * Returns the animated display value for a given progress (0..1).
 * - Applies easeOutCubic easing
 * - Rounds to the nearest integer
 * - Clamps to [0, target]
 * - Returns 0 for a negative, NaN, or non-finite target
 */
export function getCountValue(target: number, progress: number): number {
  if (!Number.isFinite(target) || target < 0) return 0
  if (target === 0) return 0
  const eased = easeOutCubic(Math.max(0, Math.min(1, progress)))
  return Math.min(target, Math.max(0, Math.round(eased * target)))
}
