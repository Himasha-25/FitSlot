import { useState, useMemo, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useClasses, useDeleteClass } from '../hooks/useClasses'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { SearchBar } from '../components/SearchBar'
import { Pagination } from '../components/Pagination'
import { CapacityBar } from '../components/CapacityBar'
import { StatusBadge } from '../components/ui/StatusBadge'
import { AdminClassActions } from '../components/AdminClassActions'
import { filterClasses, sortClasses, paginate } from '../utils/classFilters'
import type { SortKey } from '../utils/classFilters'
import { ClassNotFoundError } from '../services/bookingErrors'
import { formatTime } from '../utils'
import type { FitnessClass } from '../types'

const FALLBACK_IMG = 'https://placehold.co/48x48?text=FS'
const PAGE_SIZE = 8

type FeedbackKind = 'success' | 'error'
interface Feedback { kind: FeedbackKind; message: string }

export default function AdminClassesPage() {
  useDocumentTitle('Manage classes | FitSlot')

  const navigate = useNavigate()
  const location = useLocation()

  // Read the success notice passed via navigation state once, then clear it
  // so a page refresh does not re-show it.
  const [notice] = useState<string | null>(
    () => (location.state as { notice?: string } | null)?.notice ?? null,
  )
  useEffect(() => {
    if (notice) {
      navigate(location.pathname, { replace: true, state: null })
    }
  // Run once on mount only
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { data: allClasses, isLoading, isError, refetch } = useClasses()
  const deleteMutation = useDeleteClass()

  // ── Filter / sort / page state ─────────────────────────────────────────────
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('time')
  const [page, setPage] = useState(1)

  // Reset to page 1 whenever search or sort changes
  // Derived synchronously — no useEffect needed
  const filteredSorted = useMemo(() => {
    const filtered = filterClasses(allClasses ?? [], { search, type: '', level: '', day: '' })
    return sortClasses(filtered, sortKey)
  }, [allClasses, search, sortKey])

  const { items: pageItems, totalPages } = useMemo(
    () => paginate(filteredSorted, page, PAGE_SIZE),
    [filteredSorted, page],
  )

  // Clamp page when filter reduces total pages
  const clampedPage = Math.min(page, totalPages)
  // Derive the actual page to render without storing it in state
  const visibleItems = clampedPage === page
    ? pageItems
    : paginate(filteredSorted, clampedPage, PAGE_SIZE).items

  // ── Dialog / feedback state ────────────────────────────────────────────────
  const [classToDelete, setClassToDelete] = useState<FitnessClass | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const h1Ref = useRef<HTMLHeadingElement>(null)
  const alertRef = useRef<HTMLDivElement>(null)

  // Clear feedback on unmount (leaving the page)
  useEffect(() => () => setFeedback(null), [])

  // Move focus to the alert after it appears
  useEffect(() => {
    if (feedback) alertRef.current?.focus()
  }, [feedback])

  function openDeleteDialog(cls: FitnessClass) {
    setFeedback(null)
    setClassToDelete(cls)
  }

  function closeDeleteDialog() {
    setClassToDelete(null)
  }

  function handleConfirmDelete() {
    if (!classToDelete) return
    const { id, title } = classToDelete

    deleteMutation.mutate(id, {
      onSuccess: () => {
        closeDeleteDialog()
        setFeedback({ kind: 'success', message: `${title} has been deleted.` })

        // If the deleted item was the last on the current page, go to previous page
        const remainingOnPage = visibleItems.length - 1
        if (remainingOnPage === 0 && clampedPage > 1) {
          setPage(clampedPage - 1)
        }
      },
      onError: (err) => {
        closeDeleteDialog()
        setFeedback({ kind: 'error', message: friendlyError(err) })
        refetch()
      },
    })
  }

  // ── Render states ──────────────────────────────────────────────────────────

  if (isLoading) return <LoadingSpinner label="Loading classes…" />

  if (isError) {
    return (
      <ErrorMessage
        message="Failed to load classes. Please try again."
        variant="block"
        onRetry={() => refetch()}
      />
    )
  }

  const totalCount = filteredSorted.length
  const hasClasses = (allClasses?.length ?? 0) > 0
  const hasResults = totalCount > 0

  return (
    <>
      <h1 ref={h1Ref} tabIndex={-1} className="mb-3">Manage classes</h1>

      {/* Navigation-state success notice from create/edit pages */}
      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
        </div>
      )}

      {/* Inline feedback alert */}
      {feedback && (
        <div
          ref={alertRef}
          className={`alert ${feedback.kind === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center justify-content-between mb-3`}
          role={feedback.kind === 'success' ? 'status' : 'alert'}
          tabIndex={-1}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            className="btn-close ms-3"
            aria-label="Dismiss"
            onClick={() => setFeedback(null)}
          />
        </div>
      )}

      {/* Top bar */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        {/* Results count — live region so screen readers hear updates */}
        <p aria-live="polite" className="mb-0 text-muted small">
          {totalCount} {totalCount === 1 ? 'class' : 'classes'}
        </p>
        <Link to="/admin/classes/new" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
          Add class
        </Link>
      </div>

      {/* Search + sort controls */}
      <div className="row g-2 mb-3">
        <div className="col-12 col-sm-8">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            label="Search classes"
            placeholder="Search by title, instructor or type…"
          />
        </div>
        <div className="col-12 col-sm-4">
          <label htmlFor="admin-sort" className="visually-hidden">Sort classes</label>
          <select
            id="admin-sort"
            className="form-select"
            value={sortKey}
            onChange={(e) => { setSortKey(e.target.value as SortKey); setPage(1) }}
          >
            <option value="time">Day / time</option>
            <option value="title">Title A–Z</option>
            <option value="spotsLeft">Spots left</option>
          </select>
        </div>
      </div>

      {/* Empty states */}
      {!hasClasses && (
        <EmptyState
          title="No classes yet"
          message="Get started by adding your first fitness class."
          actionLabel="Add class"
          onAction={() => navigate('/admin/classes/new')}
          icon="bi-calendar-plus"
        />
      )}

      {hasClasses && !hasResults && (
        <EmptyState
          title="No classes match your search"
          message="Try a different search term."
          actionLabel="Clear search"
          onAction={() => { setSearch(''); setPage(1) }}
          icon="bi-search"
        />
      )}

      {hasResults && (
        <>
          <h2 className="visually-hidden">Class list</h2>

          {/* ── Desktop table (md and up) ── */}
          <div className="d-none d-md-block">
          {/* table-responsive-lg: overflow-x:auto only below 992px.
               Above 992px Bootstrap sets no overflow at all (visible default),
               so the page scrolls vertically and no inner scrollbar appears. */}
            <div className="table-responsive-lg">
              <table className="table table-hover align-middle mb-0">
                <caption className="visually-hidden">All fitness classes</caption>
                <thead className="table-light">
                  <tr>
                    <th scope="col">Class</th>
                    <th scope="col">Type</th>
                    <th scope="col">Level</th>
                    <th scope="col">Day &amp; time</th>
                    <th scope="col">Instructor</th>
                    <th scope="col">Capacity</th>
                    <th scope="col">Status</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleItems.map((cls) => (
                    <tr key={cls.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={cls.imageUrl}
                            alt={`${cls.title} thumbnail`}
                            width={48}
                            height={48}
                            style={{ objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                            onError={(e) => {
                              const img = e.currentTarget
                              img.onerror = null
                              img.src = FALLBACK_IMG
                            }}
                          />
                          <span className="fw-medium">{cls.title}</span>
                        </div>
                      </td>
                      <td>{cls.type}</td>
                      <td>{cls.level}</td>
                      <td className="text-nowrap">{cls.day} · {formatTime(cls.startTime)}</td>
                      <td>{cls.instructor}</td>
                      <td style={{ minWidth: 140 }}>
                        <CapacityBar
                          enrolled={cls.enrolled}
                          capacity={cls.capacity}
                          size="sm"
                          showLabel={false}
                        />
                        <span className="small text-muted">
                          {cls.enrolled} / {cls.capacity}
                        </span>
                      </td>
                      <td>
                        <StatusBadge enrolled={cls.enrolled} capacity={cls.capacity} />
                      </td>
                      <td>
                        <div className="d-flex gap-2">
                          <AdminClassActions gymClass={cls} onDelete={openDeleteDialog} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Mobile cards (below md) ── */}
          <div className="d-md-none">
            <div className="row row-cols-1 g-3">
              {visibleItems.map((cls) => (
                <div key={cls.id} className="col">
                  <div className="card shadow-sm">
                    <div className="card-body">
                      <div className="d-flex gap-1 flex-wrap mb-2">
                        <span className="badge" style={{ backgroundColor: '#495057', color: '#fff' }}>
                          {cls.type}
                        </span>
                        <span className="badge text-bg-light border" style={{ color: '#0F172A' }}>
                          {cls.level}
                        </span>
                        <StatusBadge enrolled={cls.enrolled} capacity={cls.capacity} />
                      </div>

                      <h3 className="h6 mb-1">{cls.title}</h3>

                      <ul className="list-unstyled small text-muted mb-2 d-flex flex-column gap-1">
                        <li>
                          <i className="bi bi-person me-1" aria-hidden="true" />
                          {cls.instructor}
                        </li>
                        <li>
                          <i className="bi bi-calendar-event me-1" aria-hidden="true" />
                          {cls.day} · {formatTime(cls.startTime)}
                        </li>
                      </ul>

                      <CapacityBar
                        enrolled={cls.enrolled}
                        capacity={cls.capacity}
                        size="sm"
                        showLabel
                      />
                    </div>

                    <div className="card-footer bg-transparent border-top-0 d-flex gap-2">
                      <AdminClassActions gymClass={cls} onDelete={openDeleteDialog} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4">
              <Pagination
                currentPage={clampedPage}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}

      {/* Single ConfirmDialog — controlled by classToDelete */}
      <ConfirmDialog
        open={classToDelete !== null}
        title="Delete this class?"
        message={
          classToDelete ? (
            <>
              <strong>{classToDelete.title}</strong>
              {' '}({classToDelete.day} {formatTime(classToDelete.startTime)}) will be permanently
              removed.{classToDelete.enrolled > 0 && (
                <> {classToDelete.enrolled} {classToDelete.enrolled === 1 ? 'member is' : 'members are'} booked
                in this class and their bookings will be removed too.</>
              )}{' '}
              This cannot be undone.
            </>
          ) : ''
        }
        confirmLabel="Yes, delete class"
        cancelLabel="Keep class"
        variant="danger"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteDialog}
      />
    </>
  )
}

function friendlyError(err: unknown): string {
  if (err instanceof ClassNotFoundError) return 'This class could not be found. It may have already been deleted.'
  if (err instanceof Error) return err.message
  return 'Something went wrong. Please try again.'
}
