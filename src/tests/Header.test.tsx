import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'

const authState = vi.hoisted(() => ({
  user: null as null | { name: string; role: 'member' | 'admin' },
  logout: vi.fn(),
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: authState.user, logout: authState.logout, isAuthenticated: vi.fn() }),
}))
vi.mock('../hooks/useToast', () => ({ useToast: () => ({ info: vi.fn() }) }))
vi.mock('../store/themeStore', () => ({
  useThemeStore: (select: (state: { theme: string; toggleTheme: () => void }) => unknown) =>
    select({ theme: 'light', toggleTheme: vi.fn() }),
}))
vi.mock('../hooks/useScrolled', () => ({ useScrolled: () => false }))

const originalMatchMedia = window.matchMedia

// Listeners registered via matchMedia('(min-width: 1200px)').addEventListener
let desktopQueryListeners: Array<(e: MediaQueryListEvent) => void> = []

function setViewport(isMobile: boolean) {
  desktopQueryListeners = []
  window.matchMedia = vi.fn((query: string) => {
    const isDesktopQuery = query.includes('min-width')
    return {
      // Desktop query starts false (we're on mobile); max-width query starts true
      matches: isMobile ? (query.includes('max-width') ? true : false) : isDesktopQuery,
      addEventListener: vi.fn((_: string, cb: (e: MediaQueryListEvent) => void) => {
        if (isDesktopQuery) desktopQueryListeners.push(cb)
      }),
      removeEventListener: vi.fn(),
    }
  }) as typeof window.matchMedia
}

function renderHeader(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Header />
    </MemoryRouter>,
  )
}

describe('Header', () => {
  beforeEach(() => {
    authState.user = null
    authState.logout.mockClear()
    setViewport(false)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    window.matchMedia = originalMatchMedia
    document.body.style.overflow = ''
    document.body.style.paddingRight = ''
    document.body.classList.remove('modal-open')
    // Remove inert from any landmarks left over
    ;['main', 'footer', '[data-refresh-banner]'].forEach((sel) => {
      document.querySelector<HTMLElement>(sel)?.removeAttribute('inert')
    })
    desktopQueryListeners = []
  })

  it('shows public guest links and the booking CTA', () => {
    renderHeader()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Classes' })).toHaveAttribute('href', '/classes')
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Book a class' })).toHaveAttribute('href', '/classes')
    expect(screen.queryByRole('link', { name: 'My Bookings' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
  })

  it('shows member account links and no admin link', () => {
    authState.user = { name: 'Member User', role: 'member' }
    renderHeader()
    expect(screen.getByRole('link', { name: 'My Bookings' })).toHaveAttribute('href', '/my-bookings')
    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
  })

  it('shows the admin link for an admin', () => {
    authState.user = { name: 'Admin User', role: 'admin' }
    renderHeader()
    expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin/classes')
  })

  it('exposes the main navigation and marks the current route', () => {
    renderHeader('/classes')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Classes' })).toHaveAttribute('aria-current', 'page')
  })

  it('opens and closes the mobile menu with the accessible toggler state', () => {
    setViewport(true)
    renderHeader()
    const toggler = screen.getByRole('button', { name: 'Open menu' })
    expect(toggler).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggler)
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('closes on Escape and returns focus to the toggler', () => {
    setViewport(true)
    renderHeader()
    const toggler = screen.getByRole('button', { name: 'Open menu' })
    fireEvent.click(toggler)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(document.activeElement).toBe(toggler)
  })

  it('closes the mobile menu when a navigation link is clicked', () => {
    setViewport(true)
    renderHeader()
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const nav = screen.getByRole('navigation', { name: 'Main' })
    fireEvent.click(within(nav).getByRole('link', { name: 'Classes' }))
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('locks body scroll when the menu opens and restores it when it closes', () => {
    setViewport(true)
    renderHeader()
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(document.body.style.overflow).not.toBe('hidden')
  })

  it('renders the backdrop with aria-hidden and clicking it closes the menu', () => {
    setViewport(true)
    renderHeader()
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const backdrop = document.querySelector('.mobile-nav-backdrop')
    expect(backdrop).not.toBeNull()
    expect(backdrop).toHaveAttribute('aria-hidden', 'true')
    fireEvent.click(backdrop!)
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('sets inert on <main> and <footer> while open and removes it after closing', () => {
    setViewport(true)
    // Render landmarks so the hook can find them
    const { unmount: unmountFooter } = render(<footer data-testid="footer" />)
    const { unmount: unmountMain } = render(<main data-testid="main" />)
    renderHeader()
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(document.querySelector('main')?.hasAttribute('inert')).toBe(true)
    expect(document.querySelector('footer')?.hasAttribute('inert')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(document.querySelector('main')?.hasAttribute('inert')).toBe(false)
    expect(document.querySelector('footer')?.hasAttribute('inert')).toBe(false)
    unmountMain()
    unmountFooter()
  })

  it('restores overflow and removes inert when unmounted while open', () => {
    setViewport(true)
    const { unmount: unmountMain } = render(<main />)
    const { unmount: unmountFooter } = render(<footer />)
    const { unmount } = renderHeader()
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(document.body.style.overflow).toBe('hidden')
    unmount()
    expect(document.body.style.overflow).not.toBe('hidden')
    expect(document.querySelector('main')?.hasAttribute('inert')).toBe(false)
    unmountMain()
    unmountFooter()
  })

  it('closes the menu when the viewport grows past the xl breakpoint', () => {
    setViewport(true)
    renderHeader()
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
    // Simulate matchMedia firing the desktop query change (wrap in act for state flush)
    act(() => {
      desktopQueryListeners.forEach((cb) =>
        cb({ matches: true } as MediaQueryListEvent),
      )
    })
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
  })
})
