import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { FitnessClass } from '../types'

// Mock useClasses before importing the page
vi.mock('../hooks/useClasses', () => ({
  useClasses: vi.fn(),
}))

import { useClasses } from '../hooks/useClasses'
import SchedulePage from '../pages/SchedulePage'

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

function makeClass(overrides: Partial<FitnessClass> & { id: string; day: FitnessClass['day'] }): FitnessClass {
  return {
    title: `Class ${overrides.id}`,
    type: 'Yoga',
    level: 'Beginner',
    instructor: 'Jane Doe',
    startTime: '09:00',
    durationMinutes: 60,
    capacity: 20,
    enrolled: 5,
    location: 'Studio A',
    description: '',
    imageUrl: '',
    status: 'active',
    ...overrides,
  }
}

const MONDAY_CLASS = makeClass({ id: 'cls-mon', day: 'Monday', title: 'Monday Yoga' })
const TUESDAY_CLASS = makeClass({ id: 'cls-tue', day: 'Tuesday', title: 'Tuesday HIIT', type: 'HIIT' })

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <SchedulePage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('SchedulePage', () => {
  it('shows the h1 heading', () => {
    vi.mocked(useClasses).mockReturnValue({
      data: [MONDAY_CLASS],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never)

    renderPage()
    expect(screen.getByRole('heading', { level: 1, name: /weekly schedule/i })).toBeInTheDocument()
  })

  it('shows classes for the selected day', async () => {
    // Force "today" to be Monday by rendering with Monday data
    vi.mocked(useClasses).mockReturnValue({
      data: [MONDAY_CLASS, TUESDAY_CLASS],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never)

    renderPage()

    // Click the Monday tab explicitly to ensure it's selected
    const mondayTab = screen.getByRole('tab', { name: /Monday/ })
    await userEvent.click(mondayTab)

    expect(screen.getByText('Monday Yoga')).toBeInTheDocument()
  })

  it('switching tab changes the displayed classes', async () => {
    const user = userEvent.setup()
    vi.mocked(useClasses).mockReturnValue({
      data: [MONDAY_CLASS, TUESDAY_CLASS],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never)

    renderPage()

    await user.click(screen.getByRole('tab', { name: /Tuesday/ }))

    await waitFor(() => {
      expect(screen.getByText('Tuesday HIIT')).toBeInTheDocument()
    })
  })

  it('shows empty state when selected day has no classes', async () => {
    const user = userEvent.setup()
    vi.mocked(useClasses).mockReturnValue({
      data: [MONDAY_CLASS],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never)

    renderPage()

    // Tuesday has no classes
    await user.click(screen.getByRole('tab', { name: /Tuesday/ }))

    await waitFor(() => {
      expect(screen.getByText(/no classes on tuesday/i)).toBeInTheDocument()
    })
  })

  it('renders a link to the class detail page', async () => {
    vi.mocked(useClasses).mockReturnValue({
      data: [MONDAY_CLASS, TUESDAY_CLASS],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never)

    renderPage()

    await userEvent.click(screen.getByRole('tab', { name: /Monday/ }))

    await waitFor(() => {
      const link = screen.getByRole('link', { name: /view details for monday yoga/i })
      expect(link).toHaveAttribute('href', '/classes/cls-mon')
    })
  })

  it('shows loading skeleton when isLoading is true', () => {
    vi.mocked(useClasses).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      refetch: vi.fn(),
    } as never)

    renderPage()
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('shows error message when isError is true', () => {
    vi.mocked(useClasses).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch: vi.fn(),
    } as never)

    renderPage()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
