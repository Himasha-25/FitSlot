// TODO: replace this demo with the full filter/sort/paginate logic in the next task
import { useState, useMemo } from 'react'
import { useClasses } from '../hooks/useClasses'
import { ClassCard } from '../components/ClassCard'
import { SearchBar } from '../components/SearchBar'
import { Pagination } from '../components/Pagination'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { EmptyState } from '../components/ui/EmptyState'

const PAGE_SIZE = 6 // TODO: move to a shared constant when building the real page

export default function ClassesPage() {
  const { data: classes, isLoading, isError, refetch } = useClasses()

  // TODO: lift search + page state into a useClassFilters hook in the next task
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  // Reset to page 1 whenever the search term changes
  function handleSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  const filtered = useMemo(() => {
    if (!classes) return []
    const q = search.toLowerCase()
    return q
      ? classes.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.instructor.toLowerCase().includes(q) ||
            c.type.toLowerCase().includes(q),
        )
      : classes
  }, [classes, search])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (isLoading) return <LoadingSpinner fullPage />

  if (isError) {
    return (
      <ErrorMessage
        message="Could not load classes. Please check your connection."
        variant="block"
        onRetry={() => refetch()}
      />
    )
  }

  return (
    <>
      <h1 className="mb-4">Classes</h1>

      {/* Search bar — TODO: add type/level/day filter dropdowns in next task */}
      <div className="mb-4" style={{ maxWidth: 480 }}>
        <SearchBar
          value={search}
          onChange={handleSearch}
          label="Search classes"
          placeholder="Search by title, instructor or type…"
        />
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          title="No classes found"
          message="Try a different search term."
          actionLabel="Clear search"
          onAction={() => handleSearch('')}
        />
      ) : (
        <>
          {/* TODO: swap .grid-cards for row/col when adding filter sidebar */}
          <div className="grid-cards mb-4">
            {paginated.map((c) => (
              <ClassCard key={c.id} gymClass={c} />
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </>
  )
}
