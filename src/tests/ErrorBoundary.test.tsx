/// <reference types="@testing-library/jest-dom" />
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { ErrorBoundary } from '../components/ErrorBoundary'

// ── Helper component ──────────────────────────────────────────────────────────

function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('Test explosion')
  return <p>All good</p>
}

// Wrap with MemoryRouter because the default fallback renders <Link to="/">
function renderInRouter(ui: React.ReactNode) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders children when nothing throws', () => {
    renderInRouter(
      <ErrorBoundary>
        <Bomb shouldThrow={false} />
      </ErrorBoundary>,
    )
    expect(screen.getByText('All good')).toBeInTheDocument()
  })

  it('shows the fallback when a child throws', () => {
    // Silence the expected React error output for this test only
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    renderInRouter(
      <ErrorBoundary>
        <Bomb shouldThrow={true} />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /something went wrong/i }),
    ).toBeInTheDocument()

    spy.mockRestore()
  })

  it('resets and renders children again when "Try again" is clicked', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    let shouldThrow = true

    const { rerender } = renderInRouter(
      <ErrorBoundary>
        <Bomb shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    )

    // Boundary is showing the fallback
    expect(screen.getByRole('alert')).toBeInTheDocument()

    // Stop the child from throwing, then click "Try again"
    shouldThrow = false
    fireEvent.click(screen.getByRole('button', { name: /try again/i }))

    rerender(
      <MemoryRouter>
        <ErrorBoundary>
          <Bomb shouldThrow={shouldThrow} />
        </ErrorBoundary>
      </MemoryRouter>,
    )

    expect(screen.getByText('All good')).toBeInTheDocument()
    spy.mockRestore()
  })

  it('clears the error automatically when resetKeys change', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    const { rerender } = renderInRouter(
      <ErrorBoundary resetKeys={['/page-a']}>
        <Bomb shouldThrow={true} />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()

    // Simulate navigation: resetKeys changes, child no longer throws
    rerender(
      <MemoryRouter>
        <ErrorBoundary resetKeys={['/page-b']}>
          <Bomb shouldThrow={false} />
        </ErrorBoundary>
      </MemoryRouter>,
    )

    expect(screen.getByText('All good')).toBeInTheDocument()
    spy.mockRestore()
  })
})
