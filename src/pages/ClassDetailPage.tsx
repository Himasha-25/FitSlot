import { useParams, Link, useLocation, useNavigate } from 'react-router-dom'
import { useClass } from '../hooks/useClasses'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { CapacityBar } from '../components/CapacityBar'
import { StatusBadge } from '../components/ui/StatusBadge'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { EmptyState } from '../components/ui/EmptyState'
import { formatTime } from '../utils'

const FALLBACK_IMG = 'https://placehold.co/800x450?text=FitSlot'

export default function ClassDetailPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  const { data: gymClass, isLoading, isError, error, refetch } = useClass(id ?? '')

  // Set document title; falls back to generic title while loading or on error
  useDocumentTitle(gymClass ? `${gymClass.title} | FitSlot` : 'FitSlot')

  if (!id) {
    return (
      <EmptyState
        title="Class not found"
        message="No class ID was provided."
        actionLabel="Back to classes"
        onAction={() => navigate('/classes')}
      />
    )
  }

  if (isLoading) return <LoadingSpinner label="Loading class details…" />

  // "not found" error from classesService.getById throws `Class ${id} not found`
  if (isError || !gymClass) {
    const isNotFound = error instanceof Error && error.message.includes('not found')
    if (isNotFound || !gymClass) {
      return (
        <div className="py-5 text-center">
          <EmptyState
            title="Class not found"
            message="This class doesn't exist or has been removed."
            actionLabel="Back to classes"
            onAction={() => navigate('/classes')}
          />
        </div>
      )
    }
    return (
      <ErrorMessage
        message={error instanceof Error ? error.message : 'Something went wrong.'}
        variant="block"
        onRetry={() => refetch()}
      />
    )
  }

  const {
    title, type, level, instructor, day, startTime,
    durationMinutes, location: venue, enrolled, capacity, description, imageUrl,
  } = gymClass

  return (
    <div className="container py-4">
      {/* Back link */}
      <Link to="/classes" className="btn btn-link ps-0 mb-3 d-inline-flex align-items-center gap-1">
        <i className="bi bi-arrow-left" aria-hidden="true" />
        Back to classes
      </Link>

      <div className="row g-4">
        {/* Image column */}
        <div className="col-12 col-lg-6">
          <div className="ratio ratio-16x9">
            <img
              src={imageUrl}
              alt={`${title} — ${type} fitness class at ${venue}`}
              className="rounded object-fit-cover w-100 h-100"
              onError={(e) => {
                const img = e.currentTarget
                img.onerror = null
                img.src = FALLBACK_IMG
              }}
            />
          </div>
        </div>

        {/* Info column */}
        <div className="col-12 col-lg-6 d-flex flex-column gap-4">

          {/* Title + badges */}
          <div>
            <h1 className="mb-2">{title}</h1>
            <div className="d-flex gap-2 flex-wrap align-items-center">
              <span className="badge" style={{ backgroundColor: '#495057', color: '#fff' }}>{type}</span>
              <span className="badge text-bg-light border" style={{ color: '#0F172A' }}>{level}</span>
              <StatusBadge enrolled={enrolled} capacity={capacity} />
            </div>
          </div>

          {/* Class details */}
          <div>
            <h2 className="h5">Class details</h2>
            <dl className="row mb-0">
              <dt className="col-5 col-sm-4 d-flex align-items-center gap-1">
                <i className="bi bi-person" aria-hidden="true" />
                Instructor
              </dt>
              <dd className="col-7 col-sm-8 mb-2">{instructor}</dd>

              <dt className="col-5 col-sm-4 d-flex align-items-center gap-1">
                <i className="bi bi-calendar-event" aria-hidden="true" />
                Day
              </dt>
              <dd className="col-7 col-sm-8 mb-2">{day}</dd>

              <dt className="col-5 col-sm-4 d-flex align-items-center gap-1">
                <i className="bi bi-clock" aria-hidden="true" />
                Start time
              </dt>
              <dd className="col-7 col-sm-8 mb-2">{formatTime(startTime)}</dd>

              <dt className="col-5 col-sm-4 d-flex align-items-center gap-1">
                <i className="bi bi-hourglass-split" aria-hidden="true" />
                Duration
              </dt>
              <dd className="col-7 col-sm-8 mb-2">{durationMinutes} min</dd>

              <dt className="col-5 col-sm-4 d-flex align-items-center gap-1">
                <i className="bi bi-geo-alt" aria-hidden="true" />
                Location
              </dt>
              <dd className="col-7 col-sm-8 mb-0">{venue}</dd>
            </dl>
          </div>

          {/* Availability */}
          <div>
            <h2 className="h5">Availability</h2>
            <CapacityBar enrolled={enrolled} capacity={capacity} showLabel />
          </div>

          {/* Description */}
          <div>
            <h2 className="h5">About this class</h2>
            <p className="mb-0">{description}</p>
          </div>

          {/* Actions — Book / Cancel button will be added here in the next task */}
          <div className="pt-2">
            {user ? null : (
              <p className="small text-muted mb-0">
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="fw-semibold"
                >
                  Log in to book this class
                </Link>
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
