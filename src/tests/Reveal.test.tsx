import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { Reveal } from '../components/Reveal'

// Store originals so we can restore them in afterEach
const originalMatchMedia = window.matchMedia
const originalIO = window.IntersectionObserver

afterEach(() => {
  Object.defineProperty(window, 'matchMedia', { writable: true, value: originalMatchMedia })
  // @ts-expect-error — restoring to original (may be undefined in jsdom)
  window.IntersectionObserver = originalIO
})

describe('Reveal', () => {
  it('renders children visible when prefers-reduced-motion: reduce', () => {
    // Mock matchMedia to report reduced motion
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    })

    render(<Reveal><p>Content</p></Reveal>)

    const el = screen.getByText('Content').parentElement!
    // With reduced motion, inView starts true so is-visible is present immediately
    expect(el).toHaveClass('is-visible')
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('renders children visible when IntersectionObserver is unavailable', () => {
    // Remove IO to simulate environments where it is not defined
    // @ts-expect-error — intentionally deleting
    delete window.IntersectionObserver

    render(<Reveal><p>Content</p></Reveal>)

    const el = screen.getByText('Content').parentElement!
    expect(el).toHaveClass('is-visible')
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('adds is-visible when the IntersectionObserver fires', () => {
    // Ensure matchMedia reports no reduced-motion preference
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    })

    // Capture the callback so we can trigger it manually
    let observerCallback: IntersectionObserverCallback | null = null
    const observeMock = vi.fn()
    const unobserveMock = vi.fn()
    const disconnectMock = vi.fn()

    // Must be a real function (not vi.fn()) so `new IntersectionObserver(...)` works
    window.IntersectionObserver = function (cb: IntersectionObserverCallback) {
      observerCallback = cb
      return {
        observe: observeMock,
        unobserve: unobserveMock,
        disconnect: disconnectMock,
      }
    } as unknown as typeof IntersectionObserver

    render(<Reveal><p>Content</p></Reveal>)

    const el = screen.getByText('Content').parentElement!

    // Before intersection: not yet visible
    expect(el).not.toHaveClass('is-visible')

    // Simulate the observer firing with isIntersecting: true
    act(() => {
      observerCallback!(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      )
    })

    expect(el).toHaveClass('is-visible')
    // Should unobserve after first intersection (fire-once)
    expect(unobserveMock).toHaveBeenCalledOnce()
  })
})
