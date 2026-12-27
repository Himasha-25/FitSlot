import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useClasses } from '../hooks/useClasses'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { DayTabs, tabId, panelId } from '../components/DayTabs'
import { ScheduleItem } from '../components/ScheduleItem'
import { SkeletonGrid } from '../components/SkeletonGrid'
import { ErrorMessage } from '../components/ui/ErrorMessage'
import { EmptyState } from '../components/ui/EmptyState'
import { Reveal } from '../components/Reveal'
import { CLASS_DAYS } from '../utils/classFilters'
import {
  groupClassesByDay,
  getDefaultDay,
  getDayShortLabel,
  findNextDayWithClasses,
} from '../utils/schedule'
import type { Day } from '../types'

export default function SchedulePage() {
  useDocumentTitle('Schedule | FitSlot')

  const { data: classes, isLoading, isError, refetch } = useClasses()
  const [now] = useState(() => new Date())
  const todayDay = getDefaultDay(now)
  const [selected, setSelected] = useState<Day>(() => todayDay)
  const idPrefix = useId()

  const groups = useMemo(
    () => groupClassesByDay(classes ?? []),
    [classes],
  )

  const dayItems = CLASS_DAYS.map((day) => ({
    day,
    shortLabel: getDayShortLabel(day),
    count: groups[day].length,
  }))

  const selectedClasses = groups[selected]
  const totalCount = selectedClasses.length
  const isSelectedToday = selected === todayDay
  const hasAnyClasses = CLASS_DAYS.some((d) => groups[d].length > 0)

  function handleNextDay() {
    const next = findNextDayWithClasses(groups, selected)
    if (next) setSelected(next)
  }

  if (isLoading) {
    return (
      <main className="container py-4" id="main-content">
        <h1 className="section-heading">Weekly schedule</h1>
        <SkeletonGrid count={4} />
      </main>
    )
  }

  if (isError) {
    return (
      <main className="container py-4" id="main-content">
        <h1 className="section-heading">Weekly schedule</h1>
        <ErrorMessage
          message="Could not load the schedule. Please check your connection."
          variant="block"
          onRetry={() => refetch()}
        />
      </main>
    )
  }

  return (
    <main className="container py-4" id="main-content">
      <h1 className="section-heading">Weekly schedule</h1>
      <p className="text-muted mb-4">Browse classes by day and book your spot.</p>

      {!isSelectedToday && (
        <div className="mb-3">
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => setSelected(todayDay)}
          >
            <i className="bi bi-calendar-check me-1" aria-hidden="true" />
            Jump to today ({todayDay})
          </button>
        </div>
      )}

      <DayTabs
        days={dayItems}
        selected={selected}
        onSelect={setSelected}
        todayDay={todayDay}
        idPrefix={idPrefix}
      />

      {/* Polite live region announces count on day change */}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {totalCount} {totalCount === 1 ? 'class' : 'classes'} on {selected}
      </div>

      <div
        role="tabpanel"
        id={panelId(idPrefix, selected)}
        aria-labelledby={tabId(idPrefix, selected)}
        tabIndex={0}
        className="schedule-panel mt-4"
      >
        <h2 className="visually-hidden">Classes on {selected}</h2>

        {!hasAnyClasses && (
          <div className="text-center py-5">
            <EmptyState
              title="No classes scheduled"
              message="There are no fitness classes in the schedule yet."
              icon="bi-calendar-x"
            />
            <Link to="/classes" className="btn btn-primary mt-2">Browse all classes</Link>
          </div>
        )}

        {hasAnyClasses && totalCount === 0 && (
          <EmptyState
            title={`No classes on ${selected}`}
            message="Try another day."
            icon="bi-calendar2-week"
            actionLabel="See next day with classes"
            onAction={handleNextDay}
          />
        )}

        {totalCount > 0 && (
          <ul className="list-group list-group-flush schedule-list" role="list">
            {selectedClasses.map((cls, i) => (
              <Reveal key={cls.id} delayMs={Math.min(i, 7) * 60}>
                <ScheduleItem gymClass={cls} />
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
