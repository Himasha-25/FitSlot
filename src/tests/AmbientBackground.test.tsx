import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import AmbientBackground from '../components/AmbientBackground'
import { useBackgroundStore } from '../store/backgroundStore'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={<AmbientBackground />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('AmbientBackground', () => {
  beforeEach(() => {
    useBackgroundStore.setState({ animated: true, _userChose: false })
  })

  afterEach(() => {
    useBackgroundStore.setState({ animated: true, _userChose: false })
  })

  it('is aria-hidden', () => {
    renderAt('/')
    // querySelector because aria-hidden elements are excluded from accessible tree
    const el = document.querySelector('.ambient-bg')
    expect(el?.getAttribute('aria-hidden')).toBe('true')
  })

  it('is not focusable (no tabIndex, no role)', () => {
    renderAt('/')
    const el = document.querySelector('.ambient-bg') as HTMLElement
    expect(el.getAttribute('tabindex')).toBeNull()
    expect(el.getAttribute('role')).toBeNull()
  })

  it('data-accent is "orange" on /', () => {
    renderAt('/')
    expect(document.querySelector('.ambient-bg')?.getAttribute('data-accent')).toBe('orange')
  })

  it('data-accent changes to "violet" when navigating to /trainers', () => {
    renderAt('/trainers')
    expect(document.querySelector('.ambient-bg')?.getAttribute('data-accent')).toBe('violet')
  })

  it('data-accent is "navy" for /admin/classes', () => {
    renderAt('/admin/classes')
    expect(document.querySelector('.ambient-bg')?.getAttribute('data-accent')).toBe('navy')
  })

  it('data-animated="true" when store is animated', () => {
    useBackgroundStore.setState({ animated: true, _userChose: true })
    renderAt('/')
    expect(document.querySelector('.ambient-bg')?.getAttribute('data-animated')).toBe('true')
  })

  it('data-animated="false" when store is not animated', () => {
    useBackgroundStore.setState({ animated: false, _userChose: true })
    renderAt('/')
    expect(document.querySelector('.ambient-bg')?.getAttribute('data-animated')).toBe('false')
  })
})

// ── Footer pause button ────────────────────────────────────────────────────────
import { vi } from 'vitest'
import Footer from '../components/Footer'

vi.mock('../hooks/useAuth', () => ({
  useAuth: vi.fn().mockReturnValue({
    user: null,
    logout: vi.fn(),
    isAuthenticated: vi.fn(),
    isSessionValid: vi.fn(),
  }),
}))

function renderFooter() {
  return render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  )
}

describe('Footer pause button', () => {
  beforeEach(() => {
    useBackgroundStore.setState({ animated: true, _userChose: false })
  })

  afterEach(() => {
    useBackgroundStore.setState({ animated: true, _userChose: false })
  })

  it('is named "Pause background animation" when animated', () => {
    renderFooter()
    expect(screen.getByRole('button', { name: 'Pause background animation' })).toBeTruthy()
  })

  it('after click is named "Play background animation"', () => {
    renderFooter()
    fireEvent.click(screen.getByRole('button', { name: 'Pause background animation' }))
    expect(screen.getByRole('button', { name: 'Play background animation' })).toBeTruthy()
  })

  it('is reachable by keyboard (not disabled, is a button)', () => {
    renderFooter()
    const btn = screen.getByRole('button', { name: 'Pause background animation' })
    expect(btn.tagName).toBe('BUTTON')
    expect((btn as HTMLButtonElement).disabled).toBe(false)
  })
})
