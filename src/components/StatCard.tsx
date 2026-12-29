import { type ReactNode, useEffect, useRef } from 'react'

export interface StatCardProps {
  icon: string          // bootstrap-icons class e.g. "bi-calendar3"
  label: string
  value: ReactNode
  accent: 'orange' | 'amber' | 'navy'
  footer?: ReactNode
  /** Show the live indicator pill */
  live?: boolean
  /** When this value changes after first render the card plays a highlight flash */
  highlightKey?: string | number
}

export function StatCard({
  icon, label, value, accent, footer, live, highlightKey,
}: StatCardProps) {
  const cardRef    = useRef<HTMLDivElement>(null)
  const previousKey = useRef(highlightKey)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (Object.is(previousKey.current, highlightKey)) return
    previousKey.current = highlightKey
    const el = cardRef.current
    if (!el) return

    el.classList.add('stat-card--flash')

    function onEnd() {
      el?.classList.remove('stat-card--flash')
    }
    el.addEventListener('animationend', onEnd, { once: true })
    return () => el.removeEventListener('animationend', onEnd)
  }, [highlightKey])

  return (
    <div
      ref={cardRef}
      className={`stat-card stat-card--${accent} card border-0 h-100`}
    >
      <div className="card-body d-flex align-items-start gap-3 p-0">
        <div className="stat-card__tile flex-shrink-0" aria-hidden="true">
          <i className={`bi ${icon}`} />
        </div>
        <div className="stat-card__content min-w-0">
          <div className="stat-card__pill-row" aria-label={live ? 'Live data' : undefined}>
            {live && (
              <>
                <span className="stat-card__live-dot" aria-hidden="true" />
                <span className="stat-card__live-text">Live</span>
              </>
            )}
          </div>
          <div className="stat-card__label">{label}</div>
          <div className="stat-card__number">{value}</div>
          {footer !== undefined && (
            <div className="stat-card__footer">{footer}</div>
          )}
        </div>
      </div>
    </div>
  )
}
