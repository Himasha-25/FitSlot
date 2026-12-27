import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { TypeMarquee, type TypeMarqueeItem } from '../components/TypeMarquee'

const types: TypeMarqueeItem[] = [
  { type: 'Yoga', count: 3, iconClass: 'bi-peace' },
  { type: 'HIIT', count: 2, iconClass: 'bi-lightning-charge' },
  { type: 'Pilates', count: 4, iconClass: 'bi-person-arms-up' },
]
const originalMatchMedia = window.matchMedia

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  Object.defineProperty(window, 'matchMedia', { writable: true, value: originalMatchMedia })
})

function renderMarquee() {
  return render(<MemoryRouter><TypeMarquee types={types} /></MemoryRouter>)
}

describe('TypeMarquee', () => {
  it('links each real chip to its type filter', () => {
    renderMarquee()
    expect(screen.getByRole('link', { name: /Yoga/ })).toHaveAttribute('href', '/classes?type=Yoga')
    expect(screen.getByRole('link', { name: /HIIT/ })).toHaveAttribute('href', '/classes?type=HIIT')
    expect(screen.getByRole('link', { name: /Pilates/ })).toHaveAttribute('href', '/classes?type=Pilates')
  })

  it('hides and inerts the duplicate set from assistive technology and keyboard users', () => {
    renderMarquee()
    const region = screen.getByRole('region', { name: 'Browse classes by type' })
    const duplicate = region.querySelector('[aria-hidden="true"].type-marquee__set')
    expect(duplicate).toHaveAttribute('inert')
    expect(screen.getAllByRole('link')).toHaveLength(types.length)
    expect(within(region).getAllByRole('link')).toHaveLength(types.length)
  })

  it('renders no play/pause toggle button', () => {
    renderMarquee()
    expect(screen.queryByRole('button', { name: /chip animation/i })).not.toBeInTheDocument()
  })

  it('renders one static set when reduced motion is preferred', () => {
    Object.defineProperty(window, 'matchMedia', { writable: true, value: vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }) })
    renderMarquee()
    expect(screen.getAllByRole('link')).toHaveLength(types.length)
    expect(screen.queryByRole('button', { name: /chip animation/ })).not.toBeInTheDocument()
    expect(document.querySelectorAll('.type-marquee__set')).toHaveLength(1)
  })
})
