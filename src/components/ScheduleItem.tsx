import { Link } from 'react-router-dom'
import type { FitnessClass } from '../types'
import { CapacityBar } from './CapacityBar'
import { StatusBadge } from './ui/StatusBadge'
import { getCapacityInfo } from '../utils/capacity'
import { formatTime } from '../utils'

function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase()
}

interface ScheduleItemProps {
  gymClass: FitnessClass
}

export function ScheduleItem({ gymClass }: ScheduleItemProps) {
  const { id, title, instructor, location, startTime, durationMinutes, enrolled, capacity } = gymClass
  const { spotsLeft } = getCapacityInfo(enrolled, capacity)
  const spotsText = spotsLeft === 0 ? 'Class full' : `${spotsLeft} spot${spotsLeft === 1 ? '' : 's'} left`

  return (
    <li className="schedule-item list-group-item">
      <div className="schedule-item__time-col">
        <span className="schedule-item__time">{formatTime(startTime)}</span>
        <span className="schedule-item__duration text-muted">{durationMinutes} min</span>
      </div>

      <div className="schedule-item__body">
        <h3 className="schedule-item__title">{title}</h3>

        <div className="d-flex align-items-center gap-2 mb-1">
          <span className="class-card__avatar" aria-hidden="true">{initials(instructor)}</span>
          <span className="small text-muted">{instructor}</span>
        </div>

        <div className="small text-muted d-flex align-items-center gap-1">
          <i className="bi bi-geo-alt" aria-hidden="true" />
          {location}
        </div>
      </div>

      <div className="schedule-item__meta">
        <CapacityBar enrolled={enrolled} capacity={capacity} showLabel={false} size="sm" />
        <div className="d-flex align-items-center justify-content-between gap-2 mt-1">
          <span className="small text-muted">{spotsText}</span>
          <StatusBadge enrolled={enrolled} capacity={capacity} />
        </div>
        <Link
          to={`/classes/${id}`}
          className="btn btn-outline-primary btn-sm mt-2 w-100"
          aria-label={`View details for ${title}`}
        >
          View details
        </Link>
      </div>
    </li>
  )
}
