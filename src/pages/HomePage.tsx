import { memo, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useClasses } from '../hooks/useClasses'
import { useAuth } from '../hooks/useAuth'
import { useBookingStore } from '../store/bookingStore'
import { useNow } from '../hooks/useNow'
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
import {
  getOpenSpots,
  getNextClassToday,
  formatTimeUntil,
  getNextBooking,
  nextOccurrenceDate,
} from '../utils/liveStats'
import type { FitnessClass } from '../types'

const HERO_SOURCES = [
  { src: 'media/hero.webm', type: 'video/webm' },
  { src: 'media/hero.mp4',  type: 'video/mp4' },
]
const HERO_POSTER = 'media/hero-poster.jpg'

function formatClassTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

const TYPE_ICONS: Record<string, string> = {
  Yoga:     'bi-peace',
  HIIT:     'bi-lightning-charge',
  Pilates:  'bi-person-arms-up',
  Spin:     'bi-bicycle',
  Strength: 'bi-trophy',
  Zumba:    'bi-music-note-beamed',
}

// ── Memoised stats section — only re-renders when classes/user/now change ──
interface StatsSectionProps {
  classes: FitnessClass[] | undefined
  isLoading: boolean
  isError: boolean
  bookedIds: string[]
  userRole: 'member' | 'admin' | undefined
  now: Date
}

const StatsSection = memo(function StatsSection({
  classes,
  isLoading,
  isError,
  bookedIds,
  userRole,
  now,
}: StatsSectionProps) {
  const loaded = !isLoading && !isError && classes !== undefined

  const todayName    = getWeekdayName(now)
  const classesOnDay = loaded ? countClassesOnDay(classes, todayName) : 0
  const totalClasses = classes?.length ?? 0
  const openSpots    = loaded ? getOpenSpots(classes) : 0

  const nextToday = loaded ? getNextClassToday(classes, now) : null
  const nextTodayDate = nextToday ? nextOccurrenceDate(nextToday, now) : null

  const nextBooking = loaded && userRole === 'member'
    ? getNextBooking(bookedIds, classes, now)
    : null
  const nextBookingDate = nextBooking ? nextOccurrenceDate(nextBooking, now) : null

  // Footer for card 2
  let todayFooter: React.ReactNode
  if (!loaded) {
    todayFooter = null
  } else if (classesOnDay === 0) {
    todayFooter = <span>Nothing scheduled today</span>
  } else if (!nextToday) {
    todayFooter = <span>No more classes today</span>
  } else {
    const timeStr = nextTodayDate ? formatTimeUntil(nextTodayDate, now) : ''
    todayFooter = (
      <span>
        Next:{' '}
        <span className="text-truncate d-inline-block" style={{ maxWidth: '14ch', verticalAlign: 'bottom' }}>
          {formatClassTime(nextTodayDate ?? now)} {nextToday.title}
        </span>
        {timeStr && `, ${timeStr}`}
      </span>
    )
  }

  // Footer for card 3 (member)
  let bookingFooter: React.ReactNode
  if (nextBooking && nextBookingDate) {
    const day = nextBookingDate.toLocaleDateString([], { weekday: 'long' })
    bookingFooter = (
      <>
        <span className="d-block">
          Next: {day} {formatClassTime(nextBookingDate)}
        </span>
        <Link to="/my-bookings" className="stat-card__footer-link">
          View my bookings <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </>
    )
  } else {
    bookingFooter = (
      <>
        <span className="d-block">No upcoming bookings</span>
        <Link to="/my-bookings" className="stat-card__footer-link">
          View my bookings <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </>
    )
  }

  return (
    <div className="row row-cols-1 row-cols-md-3 g-3 g-lg-4">

      {/* Card 1 — Total classes */}
      <div className="col">
        <StatCard
          icon="bi-calendar3"
          label="Total classes"
          accent="orange"
          live={loaded}
          highlightKey={openSpots}
          value={
            isLoading
              ? <span aria-hidden="true">—</span>
              : <AnimatedNumber value={totalClasses} style={{ minWidth: `${String(totalClasses).length}ch` }} />
          }
          footer={
            loaded
              ? <span>{openSpots} spot{openSpots !== 1 ? 's' : ''} open right now</span>
              : undefined
          }
        />
      </div>

      {/* Card 2 — Classes today */}
      <div className="col">
        <StatCard
          icon="bi-sun"
          label="Classes today"
          accent="amber"
          live={loaded}
          highlightKey={classesOnDay}
          value={
            isLoading
              ? <span aria-hidden="true">—</span>
              : <AnimatedNumber value={classesOnDay} style={{ minWidth: `${String(classesOnDay).length}ch` }} />
          }
          footer={loaded ? todayFooter : undefined}
        />
      </div>

      {/* Card 3 — My bookings / admin spots / guest */}
      <div className="col">
        {userRole === 'member' && (
          <StatCard
            icon="bi-bookmark-check"
            label="My bookings"
            accent="orange"
            live={loaded}
            highlightKey={bookedIds.length}
            value={
              <AnimatedNumber
                value={bookedIds.length}
                style={{ minWidth: `${Math.max(1, String(bookedIds.length).length)}ch` }}
              />
            }
            footer={loaded ? bookingFooter : undefined}
          />
        )}
        {userRole === 'admin' && (
          <StatCard
            icon="bi-people"
            label="Total spots open"
            accent="orange"
            live={loaded}
            highlightKey={openSpots}
            value={
              isLoading
                ? <span aria-hidden="true">—</span>
                : <AnimatedNumber value={openSpots} style={{ minWidth: `${String(openSpots).length}ch` }} />
            }
          />
        )}
        {userRole === undefined && (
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
  )
})

// ── Page ──────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { data: classes, isLoading, isError, refetch } = useClasses()
  const { user } = useAuth()
  const bookedIds = useBookingStore((s) => s.bookedIds)

  // Stable snapshot for non-stats sections (upcoming cards, type counts)
  const [initNow] = useState(() => new Date())

  const upcomingClasses = useMemo(
    () => (classes ? getUpcomingClasses(classes, initNow, 4) : []),
    [classes, initNow],
  )
  const typeCount = useMemo(
    () => (classes ? countClassesByType(classes) : ({} as Record<string, number>)),
    [classes],
  )
  const totalClasses = classes?.length ?? 0

  const heroId     = 'home-hero-heading'
  const statsId    = 'home-stats-heading'
  const upcomingId = 'home-upcoming-heading'
  const browseId   = 'home-browse-heading'

  return (
    <>
      {/* ── a) Hero ── */}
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

      {/* ── b) Stats strip ── */}
      <Reveal as="section" className="mb-5" aria-labelledby={statsId}>
        <h2 id={statsId} className="visually-hidden">Overview</h2>
        <LiveStatsSection
          classes={classes}
          isLoading={isLoading}
          isError={isError}
          bookedIds={bookedIds}
          userRole={user?.role}
        />
      </Reveal>

      {/* ── c) Upcoming classes ── */}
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

      {/* ── d) Browse by type ── */}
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

interface LiveStatsSectionProps {
  classes: FitnessClass[] | undefined
  isLoading: boolean
  isError: boolean
  bookedIds: string[]
  userRole: 'member' | 'admin' | undefined
}

const LiveStatsSection = memo(function LiveStatsSection(props: LiveStatsSectionProps) {
  const now = useNow()
  return <StatsSection {...props} now={now} />
})
