import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { useCountUp } from '../hooks/useCountUp'

// ── helpers ───────────────────────────────────────────────────────────────────

function mockMatchMedia(prefersReduced: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn((query: string) => ({
      matches: prefersReduced
        ? query === '(prefers-reduced-motion: reduce)'
        : false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  })
}

/**
 * IO mock that fires synchronously inside observe() so the ref is already
 * attached when the callback runs. This avoids the microtask/render-cycle
 * timing issues that make waitFor time out in jsdom.
 */
function mockIOSync() {
  window.IntersectionObserver = function (cb: IntersectionObserverCallback) {
    return {
      observe(el: Element) {
        cb([{ isIntersecting: true, target: el } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
      },
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    }
  } as unknown as typeof IntersectionObserver
}

// ── save / restore globals ────────────────────────────────────────────────────

const originalMatchMedia = window.matchMedia
const originalIO = window.IntersectionObserver
const originalRAF = window.requestAnimationFrame
const originalCAF = window.cancelAnimationFrame

afterEach(() => {
  Object.defineProperty(window, 'matchMedia', { writable: true, value: originalMatchMedia })
  window.IntersectionObserver = originalIO
  window.requestAnimationFrame = originalRAF
  window.cancelAnimationFrame = originalCAF
  vi.restoreAllMocks()
})

// ── tiny test component ───────────────────────────────────────────────────────

interface Props { target: number; durationMs?: number; onValue: (v: number) => void }
function Counter({ target, durationMs, onValue }: Props) {
  const [ref, value] = useCountUp(target, durationMs ? { durationMs } : undefined)
  onValue(value)
  return <div ref={ref as React.Ref<HTMLDivElement>} data-testid="counter">{value}</div>
}

// ── tests ─────────────────────────────────────────────────────────────────────

describe('useCountUp', () => {
  describe('with prefers-reduced-motion: reduce', () => {
    beforeEach(() => {
      mockMatchMedia(true)
      window.IntersectionObserver = function () {
        return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() }
      } as unknown as typeof IntersectionObserver
    })

    it('returns the target immediately without animating', () => {
      let captured = -1
      act(() => { render(<Counter target={42} onValue={(v) => { captured = v }} />) })
      expect(captured).toBe(42)
    })

    it('returns 0 for target 0', () => {
      let captured = -1
      act(() => { render(<Counter target={0} onValue={(v) => { captured = v }} />) })
      expect(captured).toBe(0)
    })
  })

  describe('with motion allowed and element in view', () => {
    beforeEach(() => {
      mockMatchMedia(false)
      mockIOSync()
    })

    it('starts at 0 and reaches the target after the duration', () => {
      // Set up performance.now BEFORE render so startTime is mocked
      let now = 0
      vi.spyOn(performance, 'now').mockImplementation(() => now)

      const rafCallbacks: FrameRequestCallback[] = []
      window.requestAnimationFrame = vi.fn((cb) => {
        rafCallbacks.push(cb)
        return rafCallbacks.length
      }) as unknown as typeof requestAnimationFrame
      window.cancelAnimationFrame = vi.fn() as unknown as typeof cancelAnimationFrame

      let captured = -1
      act(() => { render(<Counter target={100} durationMs={800} onValue={(v) => { captured = v }} />) })

      // After mount + IO fires synchronously: rAF should be scheduled
      expect(rafCallbacks.length).toBeGreaterThan(0)

      // t=0: progress=0, value=0
      act(() => { rafCallbacks.at(-1)?.(0) })
      expect(captured).toBe(0)

      // t=400ms: halfway, eased value between 0 and 100
      now = 400
      act(() => { rafCallbacks.at(-1)?.(400) })
      expect(captured).toBeGreaterThan(0)
      expect(captured).toBeLessThan(100)

      // t=800ms: end, must reach exactly 100
      now = 800
      act(() => { rafCallbacks.at(-1)?.(800) })
      expect(captured).toBe(100)
    })
  })

  describe('target change after first animation', () => {
    beforeEach(() => {
      mockMatchMedia(false)
      mockIOSync()
    })

    it('tweens from current value to new target without resetting to 0', () => {
      let now = 0
      vi.spyOn(performance, 'now').mockImplementation(() => now)

      const rafCallbacks: FrameRequestCallback[] = []
      window.requestAnimationFrame = vi.fn((cb) => {
        rafCallbacks.push(cb)
        return rafCallbacks.length
      }) as unknown as typeof requestAnimationFrame
      window.cancelAnimationFrame = vi.fn() as unknown as typeof cancelAnimationFrame

      let captured = -1
      const { rerender } = render(
        <Counter target={10} durationMs={400} onValue={(v) => { captured = v }} />,
      )

      // Complete the first animation (t=400ms)
      now = 400
      act(() => { rafCallbacks.at(-1)?.(400) })
      expect(captured).toBe(10)

      // Change target — should tween from 10, not from 0
      act(() => {
        rerender(<Counter target={20} durationMs={400} onValue={(v) => { captured = v }} />)
      })

      // Immediately after target change: value must still be 10 (not 0)
      expect(captured).toBe(10)

      // After tween completes: value must reach 20
      now = 800
      act(() => { rafCallbacks.at(-1)?.(800) })
      expect(captured).toBe(20)
    })
  })

  describe('unmount', () => {
    beforeEach(() => {
      mockMatchMedia(false)
      mockIOSync()
    })

    it('cancels the animation frame on unmount', () => {
      vi.spyOn(performance, 'now').mockReturnValue(0)

      const cancelMock = vi.fn()
      let lastHandle = 0
      window.requestAnimationFrame = vi.fn(() => {
        lastHandle += 1
        return lastHandle
      }) as unknown as typeof requestAnimationFrame
      window.cancelAnimationFrame = cancelMock as unknown as typeof cancelAnimationFrame

      let unmountFn!: () => void
      act(() => {
        const { unmount } = render(<Counter target={50} onValue={() => {}} />)
        unmountFn = unmount
      })

      // rAF should have been scheduled after IO fired
      expect(lastHandle).toBeGreaterThan(0)
      const handleBeforeUnmount = lastHandle

      act(() => { unmountFn() })

      expect(cancelMock).toHaveBeenCalledWith(handleBeforeUnmount)
    })
  })
})
