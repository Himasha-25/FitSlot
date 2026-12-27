import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TrainersPage from '../pages/TrainersPage'
import type { FitnessClass } from '../types'

// ── Mock useClasses ───────────────────────────────────────────────────────────

const mockClasses: FitnessClass[] = [
  {
    id: '1', title: 'Morning Yoga', type: 'Yoga', level: 'Beginner',
    instructor: 'Sarah Mitchell', day: 'Monday', startTime: '07:00',
    durationMinutes: 60, capacity: 20, enrolled: 14,
    location: 'Studio A', description: '', imageUrl: '', status: 'active',
  },
  {
    id: '2', title: 'HIIT Blast', type: 'HIIT', level: 'Advanced',
    instructor: 'Aaron Blake', day: 'Tuesday', startTime: '09:00',
    durationMinutes: 45, capacity: 10, enrolled: 8,
    location: 'Studio B', description: '', imageUrl: '', status: 'active',
  },
  {
    id: '3', title: 'Pilates Flow', type: 'Pilates', level: 'Intermediate',
    instructor: 'Sarah Mitchell', day: 'Wednesday', startTime: '10:00',
    durationMinutes: 50, capacity: 15, enrolled: 15,
    location: 'Studio A', description: '', imageUrl: '', status: 'active',
  },
]

vi.mock('../hooks/useClasses', () => ({
  useClasses: () => ({ data: mockClasses, isLoading: false, isError: false, refetch: vi.fn() }),
}))

afterEach(() => vi.restoreAllMocks())

function renderPage() {
  return render(
    <MemoryRouter>
      <TrainersPage />
    </MemoryRouter>,
  )
}

describe('TrainersPage', () => {
  it('renders one card per unique instructor', () => {
    renderPage()
    // 2 unique instructors: Aaron Blake, Sarah Mitchell
    expect(screen.getByRole('heading', { name: 'Aaron Blake' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sarah Mitchell' })).toBeInTheDocument()
  })

  it('type filter narrows the list to matching instructors', () => {
    renderPage()
    const select = screen.getByRole('combobox', { name: /filter by class type/i })
    fireEvent.change(select, { target: { value: 'HIIT' } })
    expect(screen.getByRole('heading', { name: 'Aaron Blake' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Sarah Mitchell' })).not.toBeInTheDocument()
  })

  it('shows empty state when no instructor matches the selected type', () => {
    renderPage()
    const select = screen.getByRole('combobox', { name: /filter by class type/i })
    fireEvent.change(select, { target: { value: 'Spin' } })
    expect(screen.getByText(/No trainers teach Spin/i)).toBeInTheDocument()
  })

  it('empty state action resets the filter', () => {
    renderPage()
    const select = screen.getByRole('combobox', { name: /filter by class type/i })
    fireEvent.change(select, { target: { value: 'Spin' } })
    fireEvent.click(screen.getByRole('button', { name: /show all trainers/i }))
    expect(screen.getByRole('heading', { name: 'Aaron Blake' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sarah Mitchell' })).toBeInTheDocument()
  })
})
