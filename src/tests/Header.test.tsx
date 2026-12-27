import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Header from '../components/Header'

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

function setViewport(isMobile: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
      matches: isMobile && query.includes('max-width'),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as typeof window.matchMedia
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
})
