import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useClasses } from '../hooks/useClasses'
import { useAuth } from '../hooks/useAuth'
import { useBookingStore } from '../store/bookingStore'
import { ClassCard } from '../components/ClassCard'
import { SkeletonGrid } from '../components/SkeletonGrid'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { EmptyState } from '../components/ui/EmptyState'
import { Reveal } from '../components/Reveal'
import { useCountUp } from '../hooks/useCountUp'
import { CLASS_TYPES } from '../utils/classFilters'
import {
  getUpcomingClasses,
  countClassesOnDay,
  getWeekdayName,
  countClassesByType,
} from '../utils/homeStats'

const TYPE_ICONS: Record<string, string> = {
  Yoga:     'bi-peace',
  HIIT:     'bi-lightning-charge',
  Pilates:  'bi-person-arms-up',
  Spin:     'bi-bicycle',
  Strength: 'bi-trophy',
  Zumba:    'bi-music-note-beamed',
}

/**
 * Animated stat number.
 * - The counting span is aria-hidden so screen readers skip the intermediate values.
 * - A visually-hidden span holds the final target so AT reads the real number immediately.
 * - The ref from useCountUp attaches to the outer wrapper, which is the element
 *   the IntersectionObserver watches to trigger the animation.
 */
function StatNumber({ value, className = '' }: { value: number; className?: string }) {
  const [ref, displayed] = useCountUp(value)
  return (
    <div ref={ref as React.Ref<HTMLDivElement>} className={`stat-card__number ${className}`.trim()}>
      {/* Animated display — hidden from AT while counting */}
      <span aria-hidden="true">{displayed}</span>
      {/* Final value always present for screen readers */}
      <span className="visually-hidden">{value}</span>
    </div>
  )
}

export default function HomePage() {
  const { data: classes, isLoading, isError, refetch } = useClasses()
  const { user } = useAuth()
  const bookedIds = useBookingStore((s) => s.bookedIds)

  const [now] = useState(() => new Date())
  const todayName = getWeekdayName(now)

  const upcomingClasses = useMemo(
    () => (classes ? getUpcomingClasses(classes, now, 4) : []),
    [classes, now],
  )
  const classesOnDay = useMemo(
    () => (classes ? countClassesOnDay(classes, todayName) : 0),
    [classes, todayName],
  )
  const typeCount = useMemo(
    () => (classes ? countClassesByType(classes) : ({} as Record<string, number>)),
    [classes],
  )
  const totalClasses = classes?.length ?? 0

  // Admin: total open spots across all classes
  const totalSpotsOpen = useMemo(
    () => (classes ?? []).reduce((sum, c) => sum + Math.max(0, c.capacity - c.enrolled), 0),
    [classes],
  )

  const heroId     = 'home-hero-heading'
  const statsId    = 'home-stats-heading'
  const upcomingId = 'home-upcoming-heading'
  const browseId   = 'home-browse-heading'

  return (
    <>
      {/* ── a) Hero — NOT wrapped in Reveal; above the fold, LCP element ── */}
      <section className="hero-section mb-5 text-center position-relative overflow-hidden" aria-labelledby={heroId}>
        <div className="hero-section__deco position-absolute top-0 end-0 pe-4 pt-3 hero-section__deco--float" aria-hidden="true">
          <i className="bi bi-lightning-charge-fill" />
        </div>

        <h1 id={heroId} className="hero-section__heading mb-3">
          Find your slot.<br />Own your workout.
        </h1>
        <p className="hero-section__sub mb-4">
          Browse and book fitness classes that fit your week.
        </p>
        <div className="d-flex gap-3 justify-content-center flex-wrap">
          <Link to="/classes" className="btn btn-primary btn-lg">
            Browse classes
          </Link>
          {user ? (
            <span className="btn btn-lg pe-none" style={{ color: 'var(--color-muted)' }}>
              Welcome back, {user.name}
            </span>
          ) : (
            <Link to="/login" className="btn btn-outline-secondary btn-lg">
              Log in
            </Link>
          )}
        </div>
      </section>

      {/* ── b) Stats strip ──────────────────────────────────────────────── */}
      <Reveal as="section" className="mb-5" aria-labelledby={statsId}>
        <h2 id={statsId} className="visually-hidden">Overview</h2>
        <div className="row row-cols-1 row-cols-sm-3 g-3">

          <div className="col">
            <div className="card stat-card h-100 text-center border-0 py-3">
              <div className="card-body">
                <div className="stat-card__icon-wrap mx-auto" aria-hidden="true">
                  <i className="bi bi-calendar3" />
                </div>
                {/* Show dash while loading; animate once data arrives */}
                {isLoading
                  ? <div className="stat-card__number">—</div>
                  : <StatNumber value={totalClasses} />
                }
                <div className="stat-card__label">Total classes</div>
              </div>
            </div>
          </div>

          <div className="col">
            <div className="card stat-card h-100 text-center border-0 py-3">
              <div className="card-body">
                <div className="stat-card__icon-wrap mx-auto" aria-hidden="true">
                  <i className="bi bi-sun" />
                </div>
                {isLoading
                  ? <div className="stat-card__number">—</div>
                  : <StatNumber value={classesOnDay} />
                }
                <div className="stat-card__label">
                  Classes today <span className="text-muted">({todayName})</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col">
            <div className="card stat-card h-100 text-center border-0 py-3">
              <div className="card-body">
                {user?.role === 'member' && (
                  <>
                    <div className="stat-card__icon-wrap mx-auto" aria-hidden="true">
                      <i className="bi bi-bookmark-check" />
                    </div>
                    {/* bookedIds.length is always available (no loading state) */}
                    <StatNumber value={bookedIds.length} />
                    <div className="stat-card__label">My bookings</div>
                  </>
                )}
                {user?.role === 'admin' && (
                  <>
                    <div className="stat-card__icon-wrap mx-auto" aria-hidden="true">
                      <i className="bi bi-people" />
                    </div>
                    {isLoading
                      ? <div className="stat-card__number">—</div>
                      : <StatNumber value={totalSpotsOpen} />
                    }
                    <div className="stat-card__label">Total spots open</div>
                  </>
                )}
                {/* Non-numeric state: no count-up, just the dash + login link */}
                {!user && (
                  <div className="d-flex flex-column align-items-center gap-2 pt-1">
                    <div className="stat-card__icon-wrap mx-auto" aria-hidden="true">
                      <i className="bi bi-person-circle" />
                    </div>
                    <div className="stat-card__number text-secondary">—</div>
                    <div className="stat-card__label">
                      <Link to="/login" className="text-primary fw-semibold">Log in</Link>{' '}
                      to see your bookings
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </Reveal>

      {/* ── c) Upcoming classes ─────────────────────────────────────────── */}
      <Reveal as="section" className="mb-5" aria-labelledby={upcomingId}>
        <h2 id={upcomingId} className="section-heading">Upcoming classes</h2>

        {isLoading && <SkeletonGrid count={4} />}

        {isError && (
          <ErrorMessage
            message="Could not load classes."
            variant="block"
            onRetry={() => refetch()}
          />
        )}

        {!isLoading && !isError && totalClasses === 0 && (
          <EmptyState
            title="No classes available"
            message="Check back soon for the latest schedule."
          />
        )}

        {!isLoading && !isError && totalClasses > 0 && (
          <>
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4 mb-4">
              {upcomingClasses.map((c, index) => (
                <div
                  key={c.id}
                  className="col card-stagger"
                  style={{ '--i': Math.min(index, 7) } as React.CSSProperties}
                >
                  <ClassCard gymClass={c} />
                </div>
              ))}
            </div>
            <div className="text-center">
              <Link to="/classes" className="btn btn-outline-primary">
                View all classes
              </Link>
            </div>
          </>
        )}
      </Reveal>

      {/* ── d) Browse by type ───────────────────────────────────────────── */}
      <Reveal as="section" className="mb-5" aria-labelledby={browseId}>
        <h2 id={browseId} className="section-heading">Browse by type</h2>
        <div className="d-flex flex-wrap gap-2">
          {CLASS_TYPES.map((type) => (
            <Link
              key={type}
              to={`/classes?type=${type}`}
              className="btn btn-outline-primary type-chip"
            >
              <i className={`bi ${TYPE_ICONS[type]}`} aria-hidden="true" />
              {type}
              {!isLoading && typeCount[type] !== undefined && (
                <span
                  className="badge rounded-pill ms-1"
                  style={{ background: 'var(--color-orange)', color: '#fff' }}
                >
                  {typeCount[type]}
                </span>
              )}
            </Link>
          ))}
        </div>
      </Reveal>
    </>
  )
}
