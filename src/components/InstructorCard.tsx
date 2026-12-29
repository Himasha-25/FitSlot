import { Link } from 'react-router-dom'
import type { CSSProperties } from 'react'
import type { Instructor } from '../types'
import { getAvatarColorIndex } from '../utils/instructors'
import { CLASS_TYPE_ICONS } from '../utils/classFilters'
import { AnimatedNumber } from './AnimatedNumber'

export interface InstructorCardProps {
  instructor: Instructor
}

// 5 colours — all give ≥4.5:1 contrast with #fff initials text
const AVATAR_PALETTE = [
  '#1D4ED8', // blue-700   — #fff on this = 5.9:1
  '#0F766E', // teal-700   — #fff on this = 4.6:1
  '#7C3AED', // violet-700 — #fff on this = 5.2:1
  '#B45309', // amber-700  — #fff on this = 4.6:1
  '#0369A1', // sky-700    — #fff on this = 5.5:1
]

/** Abbreviate a day name to 3 letters */
function shortDay(day: string): string {
  return day.slice(0, 3)
}

export function InstructorCard({ instructor }: InstructorCardProps) {
  const { name, initials, classCount, types, days, nextOpenSpots } = instructor
  const avatarBg = AVATAR_PALETTE[getAvatarColorIndex(name, AVATAR_PALETTE.length)]
  const href = `/classes?q=${encodeURIComponent(name)}`
  const accentStyle = { '--trainer-accent': avatarBg } as CSSProperties

  return (
    <article className="instructor-card d-flex flex-column h-100" style={accentStyle}>
      <div className="instructor-card__banner" aria-hidden="true" />
      <div className="instructor-card__body flex-grow-1 d-flex flex-column align-items-center text-center gap-3 p-4">
        <div className="instructor-card__avatar-wrap" aria-hidden="true">
          <div className="instructor-card__avatar">{initials}</div>
        </div>

        {/* Name */}
        <h3 className="instructor-card__name mb-0">{name}</h3>

        {/* Each speciality remains text-labelled; its icon is decorative. */}
        <div className="instructor-card__types" aria-label={`Teaches ${types.join(', ')}`}>
          {types.map((type) => (
            <span className="instructor-card__type" key={type}>
              <i className={`bi ${CLASS_TYPE_ICONS[type]}`} aria-hidden="true" />
              {type}
            </span>
          ))}
        </div>

        {/* Day pills */}
        <div className="instructor-card__days" aria-label="Days teaching">
          {days.map((d) => (
            <span key={d} className="instructor-card__day-pill">
              {shortDay(d)}
            </span>
          ))}
        </div>

        {/* Stats */}
        <div className="instructor-card__stats mt-auto" aria-label="Trainer statistics">
          <div className="instructor-card__stat">
            <span className="instructor-card__stat-icon" aria-hidden="true"><i className="bi bi-calendar-week" /></span>
            <span className="instructor-card__stat-copy">
              <strong><AnimatedNumber value={classCount} /></strong>
              <span>{classCount === 1 ? 'class a week' : 'classes a week'}</span>
            </span>
          </div>
          <span className="instructor-card__stat-divider" aria-hidden="true" />
          <div className="instructor-card__stat">
            <span className="instructor-card__stat-icon" aria-hidden="true"><i className="bi bi-unlock" /></span>
            <span className="instructor-card__stat-copy">
              <strong><AnimatedNumber value={nextOpenSpots} /></strong>
              <span>{nextOpenSpots === 1 ? 'spot open' : 'spots open'}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="instructor-card__footer p-3 pt-0">
        <Link
          to={href}
          className="btn instructor-card__link w-100"
          aria-label={`View classes by ${name}`}
        >
          <span>View classes</span>
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
