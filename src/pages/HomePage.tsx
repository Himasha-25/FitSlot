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
import { TypeMarquee } from '../components/TypeMarquee'
import { HeroVideo } from '../components/HeroVideo'
import { StatCard } from '../components/StatCard'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { CLASS_TYPES } from '../utils/classFilters'
import {
  getUpcomingClasses,
  countClassesOnDay,
  getWeekdayName,
  countClassesByType,
} from '../utils/homeStats'

const HERO_SOURCES = [
  { src: 'media/hero.webm', type: 'video/webm' },
  { src: 'media/hero.mp4',  type: 'video/mp4' },
]
const HERO_POSTER = 'media/hero-poster.jpg'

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
      <section className="hero-section mb-5" aria-labelledby={heroId}>
        <HeroVideo sources={HERO_SOURCES} poster={HERO_POSTER}>
          <div className="hero-section__inner text-center">
            <div className="hero-section__deco position-absolute top-0 end-0 pe-4 pt-3 hero-section__deco--float" aria-hidden="true">
              <i className="bi bi-lightning-charge-fill" />
            </div>

            <h1 id={heroId} className="hero-section__heading mb-3">
              Find your slot.<br />Own your workout.
            </h1>
            <p className="hero-section__sub mb-4">
              Browse and book fitness classes that fit your week.
            </p>
            <div className="hero-cta-group">
              <Link to="/classes" className="btn btn-primary hero-cta">
                Browse classes
              </Link>
              {user ? (
                <span className="btn pe-none hero-section__welcome hero-cta">
                  Welcome back, {user.name}
                </span>
              ) : (
                <Link to="/login" className="btn hero-section__login-btn hero-cta">
                  Log in
                </Link>
              )}
            </div>
          </div>
        </HeroVideo>
      </section>

      {/* ── b) Stats strip ──────────────────────────────────────────────── */}
      <Reveal as="section" className="mb-5" aria-labelledby={statsId}>
        <h2 id={statsId} className="visually-hidden">Overview</h2>
        <div className="row row-cols-1 row-cols-md-3 g-3 g-lg-4">

          {/* Card 1 — Total classes */}
          <div className="col">
            <StatCard
              icon="bi-calendar3"
              label="Total classes"
              accent="orange"
              value={
                isLoading
                  ? <span aria-hidden="true">—</span>
                  : <AnimatedNumber value={totalClasses} style={{ minWidth: `${String(totalClasses).length}ch` }} />
              }
              footer={
                !isLoading && (
                  <span>across {Object.keys(typeCount).length} class types</span>
                )
              }
            />
          </div>

          {/* Card 2 — Classes today */}
          <div className="col">
            <StatCard
              icon="bi-sun"
              label="Classes today"
              accent="amber"
              value={
                isLoading
                  ? <span aria-hidden="true">—</span>
                  : <AnimatedNumber value={classesOnDay} style={{ minWidth: `${String(classesOnDay).length}ch` }} />
              }
              footer={
                !isLoading && (
                  classesOnDay === 0
                    ? <span>Nothing scheduled today</span>
                    : <span>{todayName}</span>
                )
              }
            />
          </div>

          {/* Card 3 — My bookings / admin spots / guest */}
          <div className="col">
            {user?.role === 'member' && (
              <StatCard
                icon="bi-bookmark-check"
                label="My bookings"
                accent="orange"
                value={<AnimatedNumber value={bookedIds.length} style={{ minWidth: `${Math.max(1, String(bookedIds.length).length)}ch` }} />}
                footer={
                  <Link to="/my-bookings" className="stat-card__footer-link">
                    View my bookings <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                }
              />
            )}
            {user?.role === 'admin' && (
              <StatCard
                icon="bi-people"
                label="Total spots open"
                accent="orange"
                value={
                  isLoading
                    ? <span aria-hidden="true">—</span>
                    : <AnimatedNumber value={totalSpotsOpen} style={{ minWidth: `${String(totalSpotsOpen).length}ch` }} />
                }
              />
            )}
            {!user && (
              <StatCard
                icon="bi-lock"
                label="My bookings"
                accent="orange"
                value={
                  <span className="stat-card__guest-text">Log in to see your bookings</span>
                }
                footer={
                  <Link to="/login" className="btn btn-primary btn-sm">
                    Log in
                  </Link>
                }
              />
            )}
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
        <TypeMarquee
          types={CLASS_TYPES.map((type) => ({
            type,
            count: isLoading ? 0 : (typeCount[type] ?? 0),
            iconClass: TYPE_ICONS[type],
          }))}
        />
      </Reveal>
    </>
  )
}
