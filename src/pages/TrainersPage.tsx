import { useMemo, useState } from 'react'
import { useClasses } from '../hooks/useClasses'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { InstructorCard } from '../components/InstructorCard'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { getInstructors } from '../utils/instructors'
import { CLASS_TYPES } from '../utils/classFilters'
import type { ClassType } from '../types'

export default function TrainersPage() {
  useDocumentTitle('Trainers | FitSlot')

  const { data: classes, isLoading, isError, refetch } = useClasses()
  const [typeFilter, setTypeFilter] = useState<ClassType | ''>('')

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
    <main className="container py-4" id="main-content">
      <h1 className="section-heading">Our trainers</h1>

      <p className="text-muted mb-4">
        {allInstructors.length} instructor{allInstructors.length !== 1 ? 's' : ''} teaching {totalClasses} weekly class{totalClasses !== 1 ? 'es' : ''}
      </p>

      {/* Type filter */}
      <div className="mb-4" style={{ maxWidth: 260 }}>
        <label htmlFor="trainer-type-filter" className="form-label">Filter by class type</label>
        <select
          id="trainer-type-filter"
          className="form-select"
          style={{ minHeight: 44 }}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as ClassType | '')}
        >
          <option value="">All types</option>
          {CLASS_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Visually hidden h2 bridges h1 → h3 (InstructorCard names) */}
      <h2 className="visually-hidden">Trainer list</h2>

      {/* Live results count */}
      <p className="text-muted small mb-3" aria-live="polite" aria-atomic="true">
        {instructors.length} trainer{instructors.length !== 1 ? 's' : ''}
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
              className="col card-stagger"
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
