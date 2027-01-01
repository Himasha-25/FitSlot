/**
 * AmbientBackground — fixed decorative layer behind every page.
 * aria-hidden, not focusable, pointer-events: none.
 * Re-renders only when pathname, animated, or intensity changes; all motion is CSS.
 */
import { useLocation } from 'react-router-dom'
import { useBackgroundStore } from '../store/backgroundStore'
import { getPageAccent } from '../utils/pageAccent'

export default function AmbientBackground() {
  const { pathname } = useLocation()
  const animated  = useBackgroundStore((s) => s.animated)
  const intensity = useBackgroundStore((s) => s.intensity)
  const accent    = getPageAccent(pathname)

  return (
    <div
      className="ambient-bg"
      aria-hidden="true"
      data-accent={accent}
      data-animated={animated ? 'true' : 'false'}
      data-intensity={intensity}
    >
      {/* Rotating conic glow — one cheap extra layer, CSS-only */}
      <div className="ambient-bg__glow" />
      <div className="ambient-bg__blob ambient-bg__blob--a" />
      <div className="ambient-bg__blob ambient-bg__blob--b" />
      <div className="ambient-bg__blob ambient-bg__blob--c" />
    </div>
  )
}
