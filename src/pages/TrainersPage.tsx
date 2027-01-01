import { useMemo, useState } from 'react'
import { useClasses } from '../hooks/useClasses'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { InstructorCard } from '../components/InstructorCard'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { countTrainersByType, getInstructors } from '../utils/instructors'
import { CLASS_TYPES, CLASS_TYPE_ICONS } from '../utils/classFilters'
import type { ClassType } from '../types'

export default function TrainersPage() {
  useDocumentTitle('Trainers | FitSlot')

  const { data: classes, isLoading, isError, refetch } = useClasses()
  const [typeFilter, setTypeFilter] = useState<ClassType | ''>('')
  const [poppedFilter, setPoppedFilter] = useState<ClassType | 'all' | null>(null)

  const allInstructors = useMemo(
    () => getInstructors(classes ?? []),
    [classes],
  )

  const instructors = useMemo(
    () =>
      typeFilter
        ? allInstructors.filter((i) => i.types.includes(typeFilter))
        : allInstructors,
    [allInstructors, typeFilter],
  )

  const totalClasses = classes?.length ?? 0
  const trainerCounts = useMemo(() => countTrainersByType(allInstructors), [allInstructors])

  function selectType(type: ClassType | '') {
    setTypeFilter(type)
    setPoppedFilter(type || 'all')
  }

  if (isLoading) {
    return (
      <main className="container py-4" id="main-content">
        <h1 className="section-heading">Our trainers</h1>
        <div role="status" aria-busy="true" aria-label="Loading trainers">
          <span className="visually-hidden">Loading trainers…</span>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="col">
                <div className="instructor-card skeleton-card" aria-hidden="true">
                  <div className="instructor-card__body d-flex flex-column align-items-center gap-3 p-4">
                    <div className="skeleton-shimmer" style={{ width: 80, height: 80, borderRadius: '50%' }} />
                    <div className="skeleton-shimmer" style={{ height: '1rem', width: '60%', borderRadius: 4 }} />
                    <div className="skeleton-shimmer" style={{ height: '0.8rem', width: '80%', borderRadius: 4 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    )
  }

  if (isError) {
    return (
      <main className="container py-4" id="main-content">
        <ErrorMessage
          message="Could not load trainers. Please check your connection."
          variant="block"
          onRetry={() => refetch()}
        />
      </main>
    )
  }

  return (
    <main className="container trainers-page py-4" id="main-content">
      <header className="trainers-page__hero mb-4">
        <div className="trainers-page__intro">
          <span className="trainers-page__eyebrow">Meet the FitSlot coaching team</span>
          <h1 className="section-heading">Our trainers</h1>
          <p className="text-muted mb-0">
            {allInstructors.length} instructor{allInstructors.length !== 1 ? 's' : ''} teaching {totalClasses} weekly class{totalClasses !== 1 ? 'es' : ''}
          </p>
        </div>
        <span className="trainers-page__hero-icon" aria-hidden="true">
          <i className="bi bi-people-fill" />
        </span>
      </header>

      {/* Type chips keep the complete filter operable without a dropdown. */}
      <section className="trainer-filter mb-4" aria-labelledby="trainer-filter-label">
        <div className="trainer-filter__heading">
          <h2 id="trainer-filter-label" className="trainer-filter__label">
            <i className="bi bi-funnel" aria-hidden="true" />
            Filter by class type
          </h2>
          {typeFilter && (
            <button type="button" className="trainer-filter__clear" onClick={() => selectType('')}>
              Clear
            </button>
          )}
        </div>
        <div className="trainer-filter__chips" role="group" aria-labelledby="trainer-filter-label">
          <button
            type="button"
            className={`trainer-filter__chip${typeFilter === '' ? ' is-selected' : ''}${poppedFilter === 'all' ? ' is-popped' : ''}`}
            aria-pressed={typeFilter === ''}
            onAnimationEnd={() => setPoppedFilter(null)}
            onClick={() => selectType('')}
          >
            <i className="bi bi-grid" aria-hidden="true" />
            <span>All</span>
            <span className="trainer-filter__count">{allInstructors.length}</span>
            {typeFilter === '' && <i className="bi bi-check2 trainer-filter__check" aria-hidden="true" />}
          </button>
          {CLASS_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              className={`trainer-filter__chip${typeFilter === type ? ' is-selected' : ''}${poppedFilter === type ? ' is-popped' : ''}`}
              aria-pressed={typeFilter === type}
              onAnimationEnd={() => setPoppedFilter(null)}
              onClick={() => selectType(type)}
            >
              <i className={`bi ${CLASS_TYPE_ICONS[type]}`} aria-hidden="true" />
              <span>{type}</span>
              <span className="trainer-filter__count">{trainerCounts[type]}</span>
              {typeFilter === type && <i className="bi bi-check2 trainer-filter__check" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </section>

      {/* Visually hidden h2 bridges h1 → h3 (InstructorCard names) */}
      <h2 className="visually-hidden">Trainer list</h2>

      {/* Live results count */}
      <p className="text-muted small mb-3" aria-live="polite" aria-atomic="true">
        {instructors.length} trainer{instructors.length !== 1 ? 's' : ''}
        {typeFilter && ` teach${instructors.length === 1 ? 'es' : ''} ${typeFilter}`}
      </p>

      {/* Empty state */}
      {instructors.length === 0 && (
        <EmptyState
          title={typeFilter ? `No trainers teach ${typeFilter}` : 'No trainers found'}
          message={typeFilter ? 'Try a different class type.' : 'No instructor data available.'}
          actionLabel={typeFilter ? 'Show all trainers' : undefined}
          onAction={typeFilter ? () => setTypeFilter('') : undefined}
        />
      )}

      {/* Grid */}
      {instructors.length > 0 && (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
          {instructors.map((instructor, index) => (
            <div
              key={instructor.name}
              className="col trainer-card-stagger"
              style={{ '--i': Math.min(index, 7) } as React.CSSProperties}
            >
              <InstructorCard instructor={instructor} />
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
