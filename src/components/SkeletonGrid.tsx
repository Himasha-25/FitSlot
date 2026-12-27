import { ClassCardSkeleton } from './ClassCardSkeleton'

interface SkeletonGridProps {
  /** Number of skeleton cards to render. Defaults to 6. */
  count?: number
}

/**
 * Renders skeleton cards in the same Bootstrap row/col grid as the real
 * class listing. role="status" + aria-busy="true" announces loading to
 * screen readers; the visually-hidden text provides the label.
 */
export function SkeletonGrid({ count = 6 }: SkeletonGridProps) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading classes">
      <span className="visually-hidden">Loading classes...</span>
      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="col">
            <ClassCardSkeleton />
          </div>
        ))}
      </div>
    </div>
  )
}
