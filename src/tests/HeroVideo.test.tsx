import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HeroVideo } from '../components/HeroVideo'

const SOURCES = [
  { src: 'media/hero.webm', type: 'video/webm' },
  { src: 'media/hero.mp4',  type: 'video/mp4' },
]
const POSTER = 'media/hero-poster.jpg'

// Helpers ─────────────────────────────────────────────────────────────────────

function setMatchMedia(reducedMotion: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('reduce') ? reducedMotion : false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  })
}

function setInnerWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: width })
}

// ─────────────────────────────────────────────────────────────────────────────

describe('HeroVideo', () => {
  beforeEach(() => {
    // Default: wide screen, no reduced motion
    setMatchMedia(false)
    setInnerWidth(1280)

    // Stub IntersectionObserver — must be a real constructor
    const observe    = vi.fn()
    const disconnect = vi.fn()
    function MockIO() { return { observe, disconnect, unobserve: vi.fn() } }
    vi.stubGlobal('IntersectionObserver', MockIO)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  // Case 1: reduced motion → no <video>, poster shown ─────────────────────────
  it('renders poster img and no video when reduced motion is enabled', () => {
    setMatchMedia(true)

    render(
      <HeroVideo sources={SOURCES} poster={POSTER}>
        <h1>Hero</h1>
      </HeroVideo>,
    )

    expect(document.querySelector('img[aria-hidden="true"]')).toBeTruthy()
    expect(document.querySelector('video')).toBeNull()
  })

  // Case 2: autoplay allowed → <video> with aria-hidden, play() called ────────
  it('renders video with aria-hidden and starts playback when autoplay is allowed', async () => {
    const play = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      writable: true,
      configurable: true,
      value: play,
    })

    render(
      <HeroVideo sources={SOURCES} poster={POSTER}>
        <h1>Hero</h1>
      </HeroVideo>,
    )

    const video = document.querySelector('video')
    expect(video).toBeTruthy()
    expect(video?.getAttribute('aria-hidden')).toBe('true')

    // Allow the play() microtask to settle
    await Promise.resolve()
    expect(play).toHaveBeenCalled()
  })

  // Case 3a: NotAllowedError → fall back to poster silently ──────────────────
  it('falls back to poster silently when play() is rejected with NotAllowedError', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const consoleWarn  = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      writable: true,
      configurable: true,
      value: vi.fn().mockRejectedValue(new DOMException('play() blocked', 'NotAllowedError')),
    })

    render(
      <HeroVideo sources={SOURCES} poster={POSTER}>
        <h1>Hero</h1>
      </HeroVideo>,
    )

    await new Promise((r) => setTimeout(r, 0))

    expect(consoleError).not.toHaveBeenCalled()
    expect(consoleWarn).not.toHaveBeenCalled()
    expect(document.querySelector('video')).toBeNull()
    expect(document.querySelector('img[aria-hidden="true"]')).toBeTruthy()
  })

  // Case 3b: AbortError (pause race) → video stays mounted, no poster ─────────
  it('does NOT fall back to poster when play() is rejected with AbortError', async () => {
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      writable: true,
      configurable: true,
      value: vi.fn().mockRejectedValue(new DOMException('interrupted', 'AbortError')),
    })

    render(
      <HeroVideo sources={SOURCES} poster={POSTER}>
        <h1>Hero</h1>
      </HeroVideo>,
    )

    await new Promise((r) => setTimeout(r, 0))

    // AbortError must NOT trigger poster fallback
    expect(document.querySelector('video')).toBeTruthy()
    expect(document.querySelector('img[aria-hidden="true"]')).toBeNull()
  })

  // No playback UI in any scenario ─────────────────────────────────────────────
  it('renders no play/pause button or video controls in any scenario', () => {
    // Reduced-motion scenario
    setMatchMedia(true)
    const { unmount } = render(
      <HeroVideo sources={SOURCES} poster={POSTER}>
        <h1>Hero</h1>
      </HeroVideo>,
    )
    expect(document.querySelector('[controls]')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
    unmount()

    // Autoplay scenario
    setMatchMedia(false)
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      writable: true,
      configurable: true,
      value: vi.fn().mockResolvedValue(undefined),
    })
    render(
      <HeroVideo sources={SOURCES} poster={POSTER}>
        <h1>Hero</h1>
      </HeroVideo>,
    )
    expect(document.querySelector('[controls]')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
