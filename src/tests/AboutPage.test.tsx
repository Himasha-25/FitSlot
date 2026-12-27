import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import AboutPage from '../pages/AboutPage'

function renderAbout() {
  return render(
    <MemoryRouter>
      <AboutPage />
    </MemoryRouter>,
  )
}

describe('AboutPage', () => {
  it('renders exactly one h1', () => {
    renderAbout()
    expect(document.querySelectorAll('h1')).toHaveLength(1)
  })

  it('h1 text is "About FitSlot"', () => {
    renderAbout()
    expect(screen.getByRole('heading', { level: 1, name: /about fitslot/i })).toBeTruthy()
  })

  it('contains a link to /login', () => {
    renderAbout()
    const loginLink = screen.getByRole('link', { name: /login page/i })
    expect(loginLink.getAttribute('href')).toBe('/login')
  })

  it('contains a "Browse classes" link to /classes', () => {
    renderAbout()
    const link = screen.getByRole('link', { name: /browse classes/i })
    expect(link.getAttribute('href')).toBe('/classes')
  })
})
