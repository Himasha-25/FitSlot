import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TrainersPage from '../pages/TrainersPage'
import type { FitnessClass } from '../types'

const classes: FitnessClass[] = [
  {
    id: 'yoga', title: 'Morning Yoga', type: 'Yoga', level: 'Beginner', instructor: 'Sarah Mitchell',
    day: 'Monday', startTime: '07:00', durationMinutes: 60, capacity: 20, enrolled: 14,
    location: 'Studio A', description: '', imageUrl: '', status: 'active',
  },
  {
    id: 'pilates', title: 'Pilates Flow', type: 'Pilates', level: 'Intermediate', instructor: 'Sarah Mitchell',
    day: 'Wednesday', startTime: '10:00', durationMinutes: 50, capacity: 15, enrolled: 15,
    location: 'Studio A', description: '', imageUrl: '', status: 'active',
  },
  {
    id: 'hiit', title: 'HIIT Blast', type: 'HIIT', level: 'Advanced', instructor: 'Aaron Blake',
    day: 'Tuesday', startTime: '09:00', durationMinutes: 45, capacity: 10, enrolled: 8,
    location: 'Studio B', description: '', imageUrl: '', status: 'active',
  },
]

vi.mock('../hooks/useClasses', () => ({
  useClasses: () => ({ data: classes, isLoading: false, isError: false, refetch: vi.fn() }),
}))

afterEach(() => vi.restoreAllMocks())

function renderPage() {
  return render(<MemoryRouter><TrainersPage /></MemoryRouter>)
}

describe('Trainers filter chips', () => {
  it('has an accessible group, pressed state, counts, filtered results, and clear action', () => {
    renderPage()
    const group = screen.getByRole('group', { name: 'Filter by class type' })
    const all = within(group).getByRole('button', { name: /All/ })
    const yoga = within(group).getByRole('button', { name: /Yoga/ })

    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(within(yoga).getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2 trainers', { exact: true })).toBeInTheDocument()

    fireEvent.click(yoga)
    expect(yoga).toHaveAttribute('aria-pressed', 'true')
    expect(all).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('heading', { name: 'Sarah Mitchell' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Aaron Blake' })).not.toBeInTheDocument()
    expect(screen.getByText('1 trainer teaches Yoga')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(all).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('heading', { name: 'Aaron Blake' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sarah Mitchell' })).toBeInTheDocument()
  })
})
