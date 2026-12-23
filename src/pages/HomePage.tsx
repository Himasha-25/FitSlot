import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useClasses } from '../hooks/useClasses'
import { useAuth } from '../hooks/useAuth'
import { useBookingStore } from '../store/bookingStore'
import { ClassCard } from '../components/ClassCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { EmptyState } from '../components/ui/EmptyState'
import { CLASS_TYPES } from '../utils/classFilters'
import {
  getUpcomingClasses,
  countClassesOnDay,
  getWeekdayName,
  countClassesByType,
} from '../utils/homeStats'

// One icon per class type — Bootstrap Icons, aria-hidden on each use
const TYPE_ICONS: Record<string, string> = {
  Yoga:     'bi-peace',
  HIIT:     'bi-lightning-charge',
  Pilates:  'bi-person-arms-up',
  Spin:     'bi-bicycle',
  Strength: 'bi-trophy',
  Zumba:    'bi-music-note-beamed',
}

export default function HomePage() {
  const { data: classes, isLoading, isError, refetch } = useClasses()
  const { user } = useAuth()
  const bookedIds = useBookingStore((s) => s.bookedIds)

  // Capture "now" once per mount so derived values are stable across re-renders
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

  // ── Section IDs for aria-labelledby ──────────────────────────────────────
  const heroId    = 'home-hero-heading'
  const statsId   = 'home-stats-heading'
  const upcomingId = 'home-upcoming-heading'
  const browseId  = 'home-browse-heading'

  return (
    <>
      {/* ── a) Hero ─────────────────────────────────────────────────────── */}
      <section
        className="hero-section py-5 mb-5 text-center"
        aria-labelledby={heroId}
      >
        <h1 id={heroId} className="display-5 fw-bold mb-3">
          Find your slot.<br />Own your workout.
        </h1>
        <p className="lead mb-4" style={{ color: '#4B5563' }}>
          Browse and book fitness classes that fit your week.
        </p>
        <div className="d-flex gap-3 justify-content-center flex-wrap">
          <Link to="/classes" className="btn btn-primary btn-lg">
            Browse classes
          </Link>
          {user ? (
            <span className="btn btn-lg pe-none" style={{ color: '#4B5563' }}>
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
      <section className="mb-5" aria-labelledby={statsId}>
        <h2 id={statsId} className="visually-hidden">Overview</h2>
        <div className="row row-cols-1 row-cols-sm-3 g-3">

          {/* Total classes */}
          <div className="col">
            <div className="card h-100 text-center border-0 shadow-sm py-3">
              <div className="card-body">
                <div className="display-6 fw-bold" style={{ color: '#C2410C' }}>
                  {isLoading ? '—' : totalClasses}
                </div>
                <div className="small text-secondary mt-1">Total classes</div>
              </div>
            </div>
          </div>

          {/* Classes today */}
          <div className="col">
            <div className="card h-100 text-center border-0 shadow-sm py-3">
              <div className="card-body">
                <div className="display-6 fw-bold" style={{ color: '#C2410C' }}>
                  {isLoading ? '—' : classesOnDay}
                </div>
                <div className="small text-secondary mt-1">
                  Classes today <span className="text-muted">({todayName})</span>
                </div>
              </div>
            </div>
          </div>

          {/* My bookings / role-dependent */}
          <div className="col">
            <div className="card h-100 text-center border-0 shadow-sm py-3">
              <div className="card-body">
                {user?.role === 'member' && (
                  <>
                    <div className="display-6 fw-bold" style={{ color: '#C2410C' }}>
                      {bookedIds.length}
                    </div>
                    <div className="small text-secondary mt-1">My bookings</div>
                  </>
                )}
                {/* Admin: show total open spots across all classes */}
                {user?.role === 'admin' && (
                  <>
                    <div className="display-6 fw-bold" style={{ color: '#C2410C' }}>
                      {isLoading
                        ? '—'
                        : (classes ?? []).reduce(
                            (sum, c) => sum + Math.max(0, c.capacity - c.enrolled),
                            0,
                          )}
                    </div>
                    <div className="small text-secondary mt-1">Total spots open</div>
                  </>
                )}
                {/* Guest: prompt to log in */}
                {!user && (
                  <div className="d-flex flex-column align-items-center gap-2 pt-1">
                    <div className="display-6 fw-bold text-secondary">—</div>
                    <div className="small text-secondary">
                      <Link to="/login" className="text-primary fw-semibold">
                        Log in
                      </Link>{' '}
                      to see your bookings
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── c) Upcoming classes ─────────────────────────────────────────── */}
      <section className="mb-5" aria-labelledby={upcomingId}>
        <h2 id={upcomingId} className="mb-4">Upcoming classes</h2>

        {isLoading && <LoadingSpinner size="md" label="Loading upcoming classes…" />}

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
            {/* 4-column grid — ClassCard uses h-100 so all cards match height */}
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4 mb-4">
              {upcomingClasses.map((c) => (
                <div key={c.id} className="col">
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
      </section>

      {/* ── d) Browse by type ───────────────────────────────────────────── */}
      <section className="mb-5" aria-labelledby={browseId}>
        <h2 id={browseId} className="mb-4">Browse by type</h2>
        <div className="d-flex flex-wrap gap-2">
          {CLASS_TYPES.map((type) => (
            // Link to /classes?type=Yoga etc. — HashRouter keeps the query
            // string inside the hash: /#/classes?type=Yoga
            <Link
              key={type}
              to={`/classes?type=${type}`}
              className="btn btn-outline-primary rounded-pill type-chip"
            >
              <i className={`bi ${TYPE_ICONS[type]}`} aria-hidden="true" />
              {type}
              {/* Badge shows count only once data is loaded */}
              {!isLoading && typeCount[type] !== undefined && (
                <span className="badge rounded-pill ms-1" style={{ background: '#C2410C', color: '#fff' }}>
                  {typeCount[type]}
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
