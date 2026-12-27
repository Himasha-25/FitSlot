import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Footer from '../components/Footer'

vi.mock('../hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))

import { useAuth } from '../hooks/useAuth'

function renderFooter() {
  return render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  )
}

describe('Footer', () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      logout: vi.fn(),
      isAuthenticated: vi.fn(),
      isSessionValid: vi.fn(),
    })
  })

  it('footer nav has accessible name "Footer"', () => {
    renderFooter()
    expect(screen.getByRole('navigation', { name: 'Footer' })).toBeTruthy()
  })

  it('guest sees a Login link and no admin link', () => {
    renderFooter()
    expect(screen.getByRole('link', { name: 'Login' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Manage classes' })).toBeNull()
  })

  it('admin sees "Manage classes" and no Login link', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u1', name: 'Admin', email: 'admin@demo.com', role: 'admin', expiresAt: Date.now() + 9999999 },
      logout: vi.fn(),
      isAuthenticated: vi.fn(),
      isSessionValid: vi.fn(),
    })
    renderFooter()
    expect(screen.getByRole('link', { name: 'Manage classes' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Login' })).toBeNull()
  })

  it('"Back to top" button has visible text and calls window.scrollTo', () => {
    const scrollTo = vi.fn()
    vi.stubGlobal('scrollTo', scrollTo)

    renderFooter()
    const btn = screen.getByRole('button', { name: /back to top/i })
    expect(btn).toBeTruthy()
    fireEvent.click(btn)
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }))

    vi.unstubAllGlobals()
  })

  it('About and FAQ links appear for guest', () => {
    renderFooter()
    expect(screen.getByRole('link', { name: 'About' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'FAQ' })).toBeTruthy()
  })

  it('About and FAQ links appear for member', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u2', name: 'Alex', email: 'alex@demo.com', role: 'member', expiresAt: Date.now() + 9999999 },
      logout: vi.fn(),
      isAuthenticated: vi.fn(),
      isSessionValid: vi.fn(),
    })
    renderFooter()
    expect(screen.getByRole('link', { name: 'About' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'FAQ' })).toBeTruthy()
  })

  it('About and FAQ links appear for admin', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { id: 'u1', name: 'Admin', email: 'admin@demo.com', role: 'admin', expiresAt: Date.now() + 9999999 },
      logout: vi.fn(),
      isAuthenticated: vi.fn(),
      isSessionValid: vi.fn(),
    })
    renderFooter()
    expect(screen.getByRole('link', { name: 'About' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'FAQ' })).toBeTruthy()
  })
})
