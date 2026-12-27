import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { FitnessClass } from '../types'
import { CapacityBar } from './CapacityBar'
import { getAvailabilityStatus } from '../utils/getAvailabilityStatus'
import { getCapacityInfo } from '../utils/capacity'
import { formatTime } from '../utils'

export interface ClassCardProps {
  gymClass: FitnessClass
  /** Optional extra actions rendered in the card footer (e.g. Book / Cancel buttons) */
  actions?: ReactNode
}

const FALLBACK_IMG = 'https://placehold.co/400x180?text=FitSlot'

/** Returns the two-letter initials from a full name */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase()
}

const AVAIL_CHIP: Record<
  ReturnType<typeof getAvailabilityStatus>,
  { cls: string; label: string }
> = {
  available: { cls: 'class-card__chip--available', label: 'Available' },
  'few-spots': { cls: 'class-card__chip--few',   label: 'Few spots' },
  full:        { cls: 'class-card__chip--full',   label: 'Full' },
}

export function ClassCard({ gymClass, actions }: ClassCardProps) {
  const {
    id, title, type, level, instructor,
    day, startTime, durationMinutes,
    location, enrolled, capacity, imageUrl,
  } = gymClass

  const status = getAvailabilityStatus(enrolled, capacity)
  const { spotsLeft } = getCapacityInfo(enrolled, capacity)
  const avail = AVAIL_CHIP[status]

  const spotsText =
    spotsLeft === 0
      ? 'Class full'
      : spotsLeft <= 2
        ? `Only ${spotsLeft} left!`
        : `${spotsLeft} spots left`

  const spotsClass =
    spotsLeft === 0
      ? 'class-card__spots--full'
      : spotsLeft <= 2
        ? 'class-card__spots--few'
        : 'class-card__spots--ok'

  return (
    <article className="class-card d-flex flex-column h-100">
      {/* ── Image + overlay chips ── */}
      <div className="class-card__img-wrap">
        <img
          src={imageUrl}
          alt={`${title} — ${type} class`}
          onError={(e) => {
            const img = e.currentTarget
            img.onerror = null
            img.src = FALLBACK_IMG
          }}
        />
        {/* Type chip — top-left */}
        <span className="class-card__chip class-card__chip--type" aria-label={`Type: ${type}`}>
          {type}
        </span>
        {/* Availability chip — top-right; text label ensures colour is not the only cue */}
        <span className={`class-card__chip class-card__chip--avail ${avail.cls}`}>
          {avail.label}
        </span>
      </div>

      {/* ── Body ── */}
      <div className="class-card__body flex-grow-1">
        {/* Prominent start time */}
        <div>
          <div className="class-card__time">{formatTime(startTime)}</div>
          <div className="class-card__time-meta">
            {day} · {durationMinutes} min
          </div>
        </div>

        {/* Title */}
        <h3 className="class-card__title">{title}</h3>

        {/* Instructor row */}
        <div className="d-flex align-items-center gap-2">
          {/* Initials avatar — decorative, instructor name follows immediately */}
          <span className="class-card__avatar" aria-hidden="true">
            {initials(instructor)}
          </span>
          <span className="small" style={{ color: 'var(--color-muted)' }}>{instructor}</span>
        </div>

        {/* Location */}
        <div className="small d-flex align-items-center gap-1" style={{ color: 'var(--color-muted)' }}>
          <i className="bi bi-geo-alt" aria-hidden="true" />
          {location}
        </div>

        {/* Capacity bar + spots text + level pill */}
        <div className="mt-auto">
          <CapacityBar enrolled={enrolled} capacity={capacity} showLabel={false} size="sm" />
          <div className="d-flex align-items-center justify-content-between mt-2 gap-2">
            <span className={`class-card__spots ${spotsClass}`}>
              {spotsText}
            </span>
            <span className="class-card__level">{level}</span>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <div className="class-card__footer d-flex gap-2 flex-wrap align-items-center">
        {/* Single focusable link — descriptive label for screen readers */}
        <Link
          to={`/classes/${id}`}
          className="btn btn-primary btn-sm w-100"
          aria-label={`View details for ${title}`}
        >
          View details
        </Link>
        {actions}
      </div>
    </article>
  )
}
