import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Header from '../components/Header'

// Minimal store stubs
vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: null, logout: vi.fn(), isAuthenticated: vi.fn() }),
}))
vi.mock('../hooks/useToast', () => ({
  useToast: () => ({ info: vi.fn() }),
}))
vi.mock('../store/themeStore', () => ({
  useThemeStore: (sel: (s: { theme: string; toggleTheme: () => void }) => unknown) =>
    sel({ theme: 'light', toggleTheme: vi.fn() }),
}))
vi.mock('../hooks/useScrolled', () => ({
  useScrolled: () => false,
}))

function renderHeader() {
  return render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>,
  )
}

describe('Header hamburger', () => {
  beforeEach(() => {
    // jsdom doesn't implement matchMedia — already stubbed in setup.ts
  })

  it('toggler has accessible name "Open menu" and aria-expanded false when closed', () => {
    renderHeader()
    const btn = screen.getByRole('button', { name: 'Open menu' })
    expect(btn).toHaveAttribute('aria-expanded', 'false')
  })

  it('after click: name is "Close menu" and aria-expanded is true', () => {
    renderHeader()
    const btn = screen.getByRole('button', { name: 'Open menu' })
    fireEvent.click(btn)
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('Escape closes the menu and returns focus to the toggler', () => {
    renderHeader()
    const btn = screen.getByRole('button', { name: 'Open menu' })
    fireEvent.click(btn)
    expect(screen.getByRole('button', { name: 'Close menu' })).toBeTruthy()

    fireEvent.keyDown(document, { key: 'Escape' })
    const reopenBtn = screen.getByRole('button', { name: 'Open menu' })
    expect(reopenBtn).toHaveAttribute('aria-expanded', 'false')
    expect(document.activeElement).toBe(reopenBtn)
  })

  it('clicking a nav link closes the menu', () => {
    renderHeader()
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('button', { name: 'Close menu' })).toBeTruthy()

    // Click the "Classes" link inside the mobile panel
    const links = screen.getAllByRole('link', { name: 'Classes' })
    fireEvent.click(links[0])
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
  })
})
