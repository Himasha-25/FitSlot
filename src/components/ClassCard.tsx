import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { FitnessClass } from '../types'
import { StatusBadge } from './ui/StatusBadge'
import { CapacityBar } from './CapacityBar'
import { formatTime } from '../utils'

export interface ClassCardProps {
  gymClass: FitnessClass
  /** Optional extra actions rendered in the card footer (e.g. Book / Cancel buttons) */
  actions?: ReactNode
}

const FALLBACK_IMG = 'https://placehold.co/400x180?text=FitSlot'

export function ClassCard({ gymClass, actions }: ClassCardProps) {
  const {
    id, title, type, level, instructor,
    day, startTime, durationMinutes,
    location, enrolled, capacity, imageUrl,
  } = gymClass

  const spotsLeft = capacity - enrolled

  return (
    <article className="card h-100 shadow-sm card-hover">
      <img
        src={imageUrl}
        alt={`${title} — ${type} class`}
        className="card-img-top"
        style={{ height: 180, objectFit: 'cover' }}
        onError={(e) => {
          // Swap to fallback once; remove handler to avoid infinite loop
          const img = e.currentTarget
          img.onerror = null
          img.src = FALLBACK_IMG
        }}
      />

      <div className="card-body d-flex flex-column gap-2">
        {/* Type + level badges */}
        <div className="d-flex gap-1 flex-wrap">
          {/* Darker gray (#495057) keeps white text above 4.5:1 on this bg */}
          <span className="badge" style={{ backgroundColor: '#495057', color: '#fff' }}>{type}</span>
          <span className="badge text-bg-light border" style={{ color: '#0F172A' }}>{level}</span>
        </div>

        <h3 className="h5 card-title mb-0">{title}</h3>

        <ul className="list-unstyled mb-0 small text-muted d-flex flex-column gap-1">
          <li>
            <i className="bi bi-person text-secondary me-1" aria-hidden="true" />
            {instructor}
          </li>
          <li>
            <i className="bi bi-calendar-event text-secondary me-1" aria-hidden="true" />
            {day} · {formatTime(startTime)} · {durationMinutes} min
          </li>
          <li>
            <i className="bi bi-geo-alt text-secondary me-1" aria-hidden="true" />
            {location}
          </li>
        </ul>

        {/* Slim capacity bar above the spots text */}
        <CapacityBar enrolled={enrolled} capacity={capacity} showLabel={false} size="sm" />

        {/* Spots row — StatusBadge + numeric count */}
        <div className="d-flex align-items-center gap-2 mt-auto">
          <StatusBadge enrolled={enrolled} capacity={capacity} />
          <span className="small text-muted">
            {enrolled} / {capacity} spots taken
            {spotsLeft > 0 && (
              <span className="visually-hidden"> ({spotsLeft} remaining)</span>
            )}
          </span>
        </div>
      </div>

      <div className="card-footer bg-transparent border-top-0 d-flex gap-2 flex-wrap">
        <Link to={`/classes/${id}`} className="btn btn-primary btn-sm">
          View details
        </Link>
        {actions}
      </div>
    </article>
  )
}
