import type { ReactNode } from 'react'

export interface StatCardProps {
  icon: string          // bootstrap-icons class e.g. "bi-calendar3"
  label: string
  value: ReactNode
  accent: 'orange' | 'amber' | 'navy'
  footer?: ReactNode
}

export function StatCard({ icon, label, value, accent, footer }: StatCardProps) {
  return (
    <div className={`stat-card stat-card--${accent} card border-0 h-100`}>
      <div className="card-body d-flex align-items-center gap-3 p-0">
        <div className="stat-card__tile flex-shrink-0" aria-hidden="true">
          <i className={`bi ${icon}`} />
        </div>
        <div className="stat-card__content min-w-0">
          <div className="stat-card__label">{label}</div>
          <div className="stat-card__number">{value}</div>
          {footer && <div className="stat-card__footer">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
