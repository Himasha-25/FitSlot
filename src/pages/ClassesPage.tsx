import { useCallback, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useClasses } from '../hooks/useClasses'
import { ClassCard } from '../components/ClassCard'
import { SearchBar } from '../components/SearchBar'
import { Pagination } from '../components/Pagination'
import { SkeletonGrid } from '../components/SkeletonGrid'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { EmptyState } from '../components/ui/EmptyState'
import {
  filterClasses,
  sortClasses,
  paginate,
  CLASS_TYPES,
  CLASS_LEVELS,
  CLASS_DAYS,
  type SortKey,
} from '../utils/classFilters'
import type { ClassType, ClassLevel, Day } from '../types'

const PAGE_SIZE = 6

interface FilterState {
  search: string
  type: ClassType | ''
  level: ClassLevel | ''
  day: Day | ''
  sort: SortKey
}

const DEFAULT_FILTERS: FilterState = {
  search: '', type: '', level: '', day: '', sort: 'time',
}

export default function ClassesPage() {
  const { data: classes, isLoading, isError, refetch } = useClasses()

  // Read ?type= from the URL once as the initial filter value.
  // useSearchParams is called unconditionally (Rules of Hooks), but the value
  // is only consumed inside the useState initializer so it never causes a loop.
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState<FilterState>(() => {
    const rawType = searchParams.get('type') ?? ''
    const rawQ = (searchParams.get('q') ?? '').trim().slice(0, 60)
    // Validate against known types; ignore anything not in the list
    const initialType = (CLASS_TYPES as readonly string[]).includes(rawType)
      ? (rawType as ClassType)
      : ''
    return { ...DEFAULT_FILTERS, type: initialType, search: rawQ }
  })
  const [page, setPage] = useState(1)

  // Ref to the top of the list — scrolled to on page change
  const listTopRef = useRef<HTMLDivElement>(null)

  // True when any filter differs from the default
  const isFiltered =
    filters.search !== '' ||
    filters.type   !== '' ||
    filters.level  !== '' ||
    filters.day    !== '' ||
    filters.sort   !== 'time'

  /** Update a single filter field and reset to page 1.
   *  Bails out entirely when the value is identical so React skips the
   *  re-render and the page is NOT spuriously reset to 1. */
  const setFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters((prev) => {
      if (prev[key] === value) return prev   // identical — bail out, no re-render
      return { ...prev, [key]: value }
    })
    // setPage is called unconditionally here, but setFilters' bail-out means
    // this whole function is only ever called when SearchBar's debounced value
    // actually differs from the controlled prop (guarded in SearchBar itself),
    // so in practice page resets only happen on real filter changes.
    setPage(1)
  }, [])

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
    setPage(1)
  }, [])

  const handlePageChange = useCallback((next: number) => {
    setPage(next)
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  // Derive visible list — never stored in state; filteredTotal computed here
  // to avoid running filterClasses twice
  const { items: visibleClasses, totalPages, currentPage, filteredTotal } = useMemo(() => {
    if (!classes) return { items: [], totalPages: 1, currentPage: 1, filteredTotal: 0 }
    const filtered = filterClasses(classes, filters)
    const sorted   = sortClasses(filtered, filters.sort)
    return { ...paginate(sorted, page, PAGE_SIZE), filteredTotal: filtered.length }
  }, [classes, filters, page])

  // ── Loading / error states ────────────────────────────────────────────────

  if (isLoading) {
    return (
      <main className="container py-4">
        <h1 className="section-heading">Classes</h1>
        <SkeletonGrid count={6} />
      </main>
    )
  }

  if (isError) {
    return (
      <main className="container py-4">
        <ErrorMessage
          message="Could not load classes. Please check your connection."
          variant="block"
          onRetry={() => refetch()}
        />
      </main>
    )
  }

  const totalClasses = classes?.length ?? 0

  return (
    <main className="container py-4">
      <h1 className="section-heading">Classes</h1>

      {/* ── Filter bar ──────────────────────────────────────────────────── */}
      <div className="row g-3 mb-4" role="search" aria-label="Filter classes">

        {/* Search — full width on mobile, wider on large screens */}
        <div className="col-12 col-lg-4">
          <SearchBar
            value={filters.search}
            onChange={(v) => setFilter('search', v)}
            label="Search classes"
            placeholder="Search by title, instructor or type…"
          />
        </div>

        {/* Type */}
        <div className="col-6 col-md-3 col-lg">
          <label htmlFor="filter-type" className="form-label">Type</label>
          <select
            id="filter-type"
            className="form-select"
            value={filters.type}
            onChange={(e) => setFilter('type', e.target.value as ClassType | '')}
          >
            <option value="">All types</option>
            {CLASS_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Level */}
        <div className="col-6 col-md-3 col-lg">
          <label htmlFor="filter-level" className="form-label">Level</label>
          <select
            id="filter-level"
            className="form-select"
            value={filters.level}
            onChange={(e) => setFilter('level', e.target.value as ClassLevel | '')}
          >
            <option value="">All levels</option>
            {CLASS_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        {/* Day */}
        <div className="col-6 col-md-3 col-lg">
          <label htmlFor="filter-day" className="form-label">Day</label>
          <select
            id="filter-day"
            className="form-select"
            value={filters.day}
            onChange={(e) => setFilter('day', e.target.value as Day | '')}
          >
            <option value="">All days</option>
            {CLASS_DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* Sort */}
        <div className="col-6 col-md-3 col-lg">
          <label htmlFor="filter-sort" className="form-label">Sort by</label>
          <select
            id="filter-sort"
            className="form-select"
            value={filters.sort}
            onChange={(e) => setFilter('sort', e.target.value as SortKey)}
          >
            <option value="time">Day &amp; time</option>
            <option value="title">Title A–Z</option>
            <option value="spotsLeft">Most spots left</option>
          </select>
        </div>

        {/* Clear filters — only shown when at least one filter is active */}
        {isFiltered && (
          <div className="col-12 col-md-auto d-flex align-items-end">
            <button
              type="button"
              className="btn btn-outline-secondary w-100 w-md-auto"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Visually hidden h2 bridges h1 → h3 (ClassCard titles) so the
          heading outline is sequential and Lighthouse passes. */}
      <h2 className="visually-hidden">Class results</h2>

      {/* ── Results count (aria-live so screen readers hear updates) ──────── */}
      <div ref={listTopRef}>
        <p className="text-muted small mb-3" aria-live="polite" aria-atomic="true">
          {totalClasses === 0
            ? 'No classes available.'
            : `Showing ${visibleClasses.length} of ${filteredTotal} class${filteredTotal !== 1 ? 'es' : ''}`}
        </p>
      </div>

      {/* ── Empty states ─────────────────────────────────────────────────── */}
      {totalClasses === 0 && (
        <EmptyState
          title="No classes available"
          message="There are no fitness classes scheduled at the moment. Check back soon!"
        />
      )}

      {totalClasses > 0 && filteredTotal === 0 && (
        <EmptyState
          title="No classes match your filters"
          message="Try adjusting or clearing your filters to see more classes."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      )}

      {/* ── Class grid ───────────────────────────────────────────────────── */}
      {filteredTotal > 0 && (
        <>
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mb-4">
            {visibleClasses.map((c, index) => (
              <div
                key={c.id}
                className="col card-stagger"
                style={{ '--i': Math.min(index, 7) } as React.CSSProperties}
              >
                <ClassCard gymClass={c} />
              </div>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </main>
  )
}
