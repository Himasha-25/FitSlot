import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DayTabs } from '../components/DayTabs'
import { CLASS_DAYS } from '../utils/classFilters'
import { getDayShortLabel } from '../utils/schedule'
import type { Day } from '../types'

afterEach(() => cleanup())

const days = CLASS_DAYS.map((day) => ({ day, shortLabel: getDayShortLabel(day), count: 2 }))

function renderTabs(selected: Day = 'Monday', onSelect = () => {}) {
  return render(
    <DayTabs
      days={days}
      selected={selected}
      onSelect={onSelect}
      todayDay="Wednesday"
      idPrefix="test"
    />,
  )
}

describe('DayTabs', () => {
  it('renders 7 buttons with role="tab"', () => {
    renderTabs()
    expect(screen.getAllByRole('tab')).toHaveLength(7)
  })

  it('only the selected tab has aria-selected="true"', () => {
    renderTabs('Tuesday')
    const tabs = screen.getAllByRole('tab')
    const selected = tabs.filter((t) => t.getAttribute('aria-selected') === 'true')
    expect(selected).toHaveLength(1)
    expect(selected[0]).toHaveAccessibleName(/Tuesday/)
  })

  it('selected tab has tabIndex 0, others have -1', () => {
    renderTabs('Friday')
    const tabs = screen.getAllByRole('tab')
    const withZero = tabs.filter((t) => t.getAttribute('tabindex') === '0')
    const withMinus = tabs.filter((t) => t.getAttribute('tabindex') === '-1')
    expect(withZero).toHaveLength(1)
    expect(withMinus).toHaveLength(6)
    expect(withZero[0]).toHaveAccessibleName(/Friday/)
  })

  it('ArrowRight selects the next tab', async () => {
    const user = userEvent.setup()
    const selected: Day[] = ['Monday']
    const { rerender } = render(
      <DayTabs
        days={days}
        selected={selected[0]}
        onSelect={(d) => { selected[0] = d }}
        todayDay="Wednesday"
        idPrefix="test"
      />,
    )
    const mondayTab = screen.getByRole('tab', { name: /Monday/ })
    mondayTab.focus()
    await user.keyboard('{ArrowRight}')
    rerender(
      <DayTabs
        days={days}
        selected={selected[0]}
        onSelect={(d) => { selected[0] = d }}
        todayDay="Wednesday"
        idPrefix="test"
      />,
    )
    expect(selected[0]).toBe('Tuesday')
  })

  it('ArrowRight on the last tab wraps to the first', async () => {
    const user = userEvent.setup()
    const selected: Day[] = ['Sunday']
    const { rerender } = render(
      <DayTabs
        days={days}
        selected={selected[0]}
        onSelect={(d) => { selected[0] = d }}
        todayDay="Wednesday"
        idPrefix="test"
      />,
    )
    const sundayTab = screen.getByRole('tab', { name: /Sunday/ })
    sundayTab.focus()
    await user.keyboard('{ArrowRight}')
    rerender(
      <DayTabs
        days={days}
        selected={selected[0]}
        onSelect={(d) => { selected[0] = d }}
        todayDay="Wednesday"
        idPrefix="test"
      />,
    )
    expect(selected[0]).toBe('Monday')
  })

  it('Home key selects the first tab', async () => {
    const user = userEvent.setup()
    const selected: Day[] = ['Friday']
    const { rerender } = render(
      <DayTabs
        days={days}
        selected={selected[0]}
        onSelect={(d) => { selected[0] = d }}
        todayDay="Wednesday"
        idPrefix="test"
      />,
    )
    screen.getByRole('tab', { name: /Friday/ }).focus()
    await user.keyboard('{Home}')
    rerender(
      <DayTabs
        days={days}
        selected={selected[0]}
        onSelect={(d) => { selected[0] = d }}
        todayDay="Wednesday"
        idPrefix="test"
      />,
    )
    expect(selected[0]).toBe('Monday')
  })

  it('End key selects the last tab', async () => {
    const user = userEvent.setup()
    const selected: Day[] = ['Monday']
    const { rerender } = render(
      <DayTabs
        days={days}
        selected={selected[0]}
        onSelect={(d) => { selected[0] = d }}
        todayDay="Wednesday"
        idPrefix="test"
      />,
    )
    screen.getByRole('tab', { name: /Monday/ }).focus()
    await user.keyboard('{End}')
    rerender(
      <DayTabs
        days={days}
        selected={selected[0]}
        onSelect={(d) => { selected[0] = d }}
        todayDay="Wednesday"
        idPrefix="test"
      />,
    )
    expect(selected[0]).toBe('Sunday')
  })

  it('each tab has a visually-hidden full label', () => {
    renderTabs('Monday')
    // The visually-hidden span contains "Monday, 2 classes"
    const mondayTab = screen.getByRole('tab', { name: /Monday, 2 classes/ })
    expect(mondayTab).toBeInTheDocument()
  })
})
