export interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

/** Returns the page numbers to show, inserting `null` for ellipsis gaps. */
function buildPageRange(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages: (number | null)[] = [1]

  if (current > 3) pages.push(null) // leading ellipsis

  const start = Math.max(2, current - 1)
  const end   = Math.min(total - 1, current + 1)
  for (let p = start; p <= end; p++) pages.push(p)

  if (current < total - 2) pages.push(null) // trailing ellipsis

  pages.push(total)
  return pages
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = buildPageRange(currentPage, totalPages)

  return (
    <nav aria-label="Pagination">
      {/* ── Compact view: shown only below sm (576px) ── */}
      <div className="d-flex d-sm-none align-items-center justify-content-center gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
        >
          ‹ Prev
        </button>
        {/* Plain text — no interactive element needed here */}
        <span className="small" aria-live="polite" aria-atomic="true">
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
        >
          Next ›
        </button>
      </div>

      {/* ── Full numbered view: shown from sm up ── */}
      <ul className="pagination justify-content-center d-none d-sm-flex flex-wrap mb-0">
        {/* Previous */}
        <li className={`page-item${currentPage === 1 ? ' disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            ‹
          </button>
        </li>

        {pages.map((page, idx) =>
          page === null ? (
            // Ellipsis — not interactive, hidden from AT as decorative
            <li key={`ellipsis-${idx}`} className="page-item disabled" aria-hidden="true">
              <span className="page-link">…</span>
            </li>
          ) : (
            <li
              key={page}
              className={`page-item${page === currentPage ? ' active' : ''}`}
            >
              <button
                type="button"
                className="page-link"
                onClick={() => onPageChange(page)}
                aria-current={page === currentPage ? 'page' : undefined}
                aria-label={`Page ${page}`}
              >
                {page}
              </button>
            </li>
          ),
        )}

        {/* Next */}
        <li className={`page-item${currentPage === totalPages ? ' disabled' : ''}`}>
          <button
            type="button"
            className="page-link"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            ›
          </button>
        </li>
      </ul>
    </nav>
  )
}
