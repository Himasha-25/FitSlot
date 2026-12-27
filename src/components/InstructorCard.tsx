import { Link } from 'react-router-dom'
import type { Instructor } from '../types'
import { getAvatarColorIndex } from '../utils/instructors'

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

  return (
    <article className="instructor-card d-flex flex-column h-100">
      <div className="instructor-card__body flex-grow-1 d-flex flex-column align-items-center text-center gap-3 p-4">
        {/* Avatar */}
        <div
          className="instructor-card__avatar"
          style={{ background: avatarBg }}
          aria-hidden="true"
        >
          {initials}
        </div>

        {/* Name */}
        <h3 className="instructor-card__name mb-0">{name}</h3>

        {/* Types */}
        <p className="instructor-card__types mb-0">
          Teaches {types.join(', ')}
        </p>

        {/* Day pills */}
        <div className="d-flex flex-wrap justify-content-center gap-1" aria-label="Days teaching">
          {days.map((d) => (
            <span key={d} className="instructor-card__day-pill">
              {shortDay(d)}
            </span>
          ))}
        </div>

        {/* Stats */}
        <div className="instructor-card__stats d-flex flex-column gap-1 mt-auto">
          <span>
            <strong>{classCount}</strong> {classCount === 1 ? 'class' : 'classes'} a week
          </span>
          <span className="instructor-card__spots">
            {nextOpenSpots} {nextOpenSpots === 1 ? 'spot' : 'spots'} open across their classes
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="instructor-card__footer p-3 pt-0">
        <Link
          to={href}
          className="btn btn-outline-primary w-100"
          aria-label={`View classes by ${name}`}
        >
          View classes
        </Link>
      </div>
    </article>
  )
}
