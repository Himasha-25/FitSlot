/**
 * Mimics the ClassCard layout using Bootstrap placeholder-glow.
 * All shapes are aria-hidden; the wrapping SkeletonGrid provides
 * role="status" aria-busy="true" with a visually-hidden label.
 */
export function ClassCardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      {/* Image area */}
      <div className="skeleton-card__img skeleton-shimmer" />

      <div className="skeleton-card__body placeholder-glow">
        {/* Time */}
        <div>
          <span className="placeholder col-4 skeleton-shimmer d-block mb-1" style={{ height: '1.35rem', borderRadius: 4 }} />
          <span className="placeholder col-6 skeleton-shimmer d-block" style={{ height: '0.8rem', borderRadius: 4 }} />
        </div>
        {/* Title */}
        <span className="placeholder col-10 skeleton-shimmer d-block" style={{ height: '1rem', borderRadius: 4 }} />
        {/* Instructor */}
        <div className="d-flex align-items-center gap-2">
          <span className="skeleton-shimmer" style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0, display: 'inline-block' }} />
          <span className="placeholder col-5 skeleton-shimmer d-block" style={{ height: '0.8rem', borderRadius: 4 }} />
        </div>
        {/* Location */}
        <span className="placeholder col-7 skeleton-shimmer d-block" style={{ height: '0.8rem', borderRadius: 4 }} />
        {/* Capacity bar */}
        <div>
          <span className="skeleton-shimmer d-block" style={{ height: 6, borderRadius: 4 }} />
          <div className="d-flex justify-content-between mt-2">
            <span className="placeholder col-4 skeleton-shimmer d-block" style={{ height: '0.8rem', borderRadius: 4 }} />
            <span className="placeholder col-3 skeleton-shimmer d-block" style={{ height: '0.8rem', borderRadius: 4 }} />
          </div>
        </div>
      </div>

      <div className="skeleton-card__footer">
        <span className="skeleton-shimmer d-block" style={{ height: '2rem', borderRadius: 6 }} />
      </div>
    </div>
  )
}
