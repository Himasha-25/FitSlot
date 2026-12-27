import { useRef, type KeyboardEvent } from 'react'
import type { Day } from '../types'

export interface DayTabItem {
  day: Day
  shortLabel: string
  count: number
}

export interface DayTabsProps {
  days: DayTabItem[]
  selected: Day
  onSelect: (day: Day) => void
  todayDay: Day
  /** id prefix shared with the tabpanel so aria-controls/aria-labelledby match */
  idPrefix: string
}

export function tabId(prefix: string, day: Day) { return `${prefix}-tab-${day}` }
export function panelId(prefix: string, day: Day) { return `${prefix}-panel-${day}` }

export function DayTabs({ days, selected, onSelect, todayDay, idPrefix }: DayTabsProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const idx = days.findIndex((d) => d.day === selected)
    let next = idx
    if (e.key === 'ArrowRight') next = (idx + 1) % days.length
    else if (e.key === 'ArrowLeft') next = (idx - 1 + days.length) % days.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = days.length - 1
    else return

    e.preventDefault()
    const nextDay = days[next].day
    onSelect(nextDay)
    tabRefs.current[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label="Day of the week"
      className="day-tabs"
      onKeyDown={handleKeyDown}
    >
      {days.map(({ day, shortLabel, count }, i) => {
        const isSelected = day === selected
        const isToday = day === todayDay
        return (
          <button
            key={day}
            ref={(el) => { tabRefs.current[i] = el }}
            role="tab"
            id={tabId(idPrefix, day)}
            aria-selected={isSelected}
            aria-controls={panelId(idPrefix, day)}
            tabIndex={isSelected ? 0 : -1}
            className={`day-tabs__tab${isSelected ? ' day-tabs__tab--active' : ''}`}
            onClick={() => onSelect(day)}
          >
            <span aria-hidden="true">{shortLabel}</span>
            <span className="day-tabs__count" aria-hidden="true">{count}</span>
            {isToday && <span className="day-tabs__today" aria-hidden="true">Today</span>}
            <span className="visually-hidden">
              {day}, {count} {count === 1 ? 'class' : 'classes'}
              {isToday ? ', today' : ''}
            </span>
          </button>
        )
      })}
    </div>
  )
}
