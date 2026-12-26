// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createElement, type ReactNode } from 'react'
import { useBookClass, useCancelBooking } from '../hooks/useBooking'
import { useToastStore } from '../store/toastStore'
import { useAuthStore } from '../store/authStore'
import { queryKeys } from '../hooks/queryKeys'
import { bookingService } from '../services/bookingService'
import type { FitnessClass, AuthUser } from '../types'

// ── Mocks ─────────────────────────────────────────────────────────────────────

vi.mock('../services/bookingService', () => ({
  bookingService: {
    bookClass:     vi.fn(),
    cancelBooking: vi.fn(),
  },
}))

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeClass(overrides: Partial<FitnessClass> = {}): FitnessClass {
  return {
    id: 'cls-1', title: 'Morning Flow Yoga', type: 'Yoga', level: 'Beginner',
    instructor: 'Jane', day: 'Monday', startTime: '07:00', durationMinutes: 60,
    capacity: 20, enrolled: 10, location: 'Studio A', description: '', imageUrl: '',
    status: 'active', ...overrides,
  }
}

function makeUser(): AuthUser {
  return {
    id: 'u1', name: 'Test', email: 't@t.com', role: 'member',
    token: 'tok', expiresAt: Date.now() + 60_000,
  }
}

function makeWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

function freshClient() {
  return new QueryClient({ defaultOptions: { mutations: { retry: false }, queries: { retry: false } } })
}

// ── Tests ─────────────────────────────────────────────────────────────────────

beforeEach(() => {
  useAuthStore.setState({ user: makeUser() })
  useToastStore.setState({ toasts: [] })
})

afterEach(() => {
  vi.restoreAllMocks()
  useAuthStore.setState({ user: null })
  useToastStore.setState({ toasts: [] })
})

describe('useBookClass — optimistic update', () => {
  it('updates the cache immediately and keeps it correct after service resolves', async () => {
    const qc = freshClient()
    const gymClass = makeClass()

    // Seed cache
    qc.setQueryData(queryKeys.classes.all, [gymClass])
    qc.setQueryData(queryKeys.classes.detail('cls-1'), gymClass)
    qc.setQueryData(queryKeys.myBookings.all, [] as string[])

    // Service resolves after a delay
    vi.mocked(bookingService.bookClass).mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 50)),
    )

    const { result } = renderHook(() => useBookClass(), { wrapper: makeWrapper(qc) })

    act(() => { result.current.mutate('cls-1') })

    // Optimistic update is immediate — before the promise resolves
    const optimisticList = qc.getQueryData<FitnessClass[]>(queryKeys.classes.all)
    expect(optimisticList?.[0].enrolled).toBe(11)
    expect(qc.getQueryData<string[]>(queryKeys.myBookings.all)).toContain('cls-1')

    // Wait for mutation to settle
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    // Cache still reflects the booking (invalidation would refetch; in tests no fetcher runs)
    expect(qc.getQueryData<string[]>(queryKeys.myBookings.all)).toContain('cls-1')
  })

  it('rolls back the cache and shows an error toast when the service rejects', async () => {
    const qc = freshClient()
    const gymClass = makeClass()

    qc.setQueryData(queryKeys.classes.all, [gymClass])
    qc.setQueryData(queryKeys.classes.detail('cls-1'), gymClass)
    qc.setQueryData(queryKeys.myBookings.all, [] as string[])

    vi.mocked(bookingService.bookClass).mockRejectedValue(new Error('network error'))

    const { result } = renderHook(() => useBookClass(), { wrapper: makeWrapper(qc) })

    act(() => { result.current.mutate('cls-1') })

    await waitFor(() => expect(result.current.isError).toBe(true))

    // Rolled back
    const rolledBack = qc.getQueryData<FitnessClass[]>(queryKeys.classes.all)
    expect(rolledBack?.[0].enrolled).toBe(10)
    expect(qc.getQueryData<string[]>(queryKeys.myBookings.all)).not.toContain('cls-1')

    // Error toast shown
    const toasts = useToastStore.getState().toasts
    expect(toasts.some((t) => t.variant === 'error')).toBe(true)
  })
})

describe('useCancelBooking — optimistic update', () => {
  it('removes the booking from my-bookings immediately', async () => {
    const qc = freshClient()
    const gymClass = makeClass({ enrolled: 11 })

    qc.setQueryData(queryKeys.classes.all, [gymClass])
    qc.setQueryData(queryKeys.classes.detail('cls-1'), gymClass)
    qc.setQueryData(queryKeys.myBookings.all, ['cls-1'])

    vi.mocked(bookingService.cancelBooking).mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 50)),
    )

    const { result } = renderHook(() => useCancelBooking(), { wrapper: makeWrapper(qc) })

    act(() => { result.current.mutate('cls-1') })

    // Optimistic removal is immediate
    expect(qc.getQueryData<string[]>(queryKeys.myBookings.all)).not.toContain('cls-1')
    const optimisticList = qc.getQueryData<FitnessClass[]>(queryKeys.classes.all)
    expect(optimisticList?.[0].enrolled).toBe(10)

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })
})
