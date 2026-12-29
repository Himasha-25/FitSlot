import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import { StatCard } from '../components/StatCard'

function renderCard(props: Parameters<typeof StatCard>[0]) {
  return render(
    <MemoryRouter>
      <StatCard {...props} />
    </MemoryRouter>,
  )
}

describe('StatCard', () => {
  it('renders label and value', () => {
    renderCard({ icon: 'bi-calendar3', label: 'Total classes', value: '42', accent: 'orange' })
    expect(screen.getByText('Total classes')).toBeInTheDocument()
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('renders footer when provided', () => {
    renderCard({
      icon: 'bi-sun',
      label: 'Classes today',
      value: '3',
      accent: 'amber',
      footer: <span>Tuesday</span>,
    })
    expect(screen.getByText('Tuesday')).toBeInTheDocument()
  })

  it('does not render footer element when footer is omitted', () => {
    const { container } = renderCard({
      icon: 'bi-sun',
      label: 'Classes today',
      value: '3',
      accent: 'amber',
    })
    expect(container.querySelector('.stat-card__footer')).toBeNull()
  })

  it('icon element is aria-hidden', () => {
    const { container } = renderCard({
      icon: 'bi-calendar3',
      label: 'Total classes',
      value: '42',
      accent: 'orange',
    })
    const tile = container.querySelector('.stat-card__tile')
    expect(tile).toHaveAttribute('aria-hidden', 'true')
  })

  it('applies the correct accent modifier class', () => {
    const { container } = renderCard({
      icon: 'bi-bookmark-check',
      label: 'My bookings',
      value: '2',
      accent: 'navy',
    })
    expect(container.querySelector('.stat-card--navy')).toBeInTheDocument()
  })
})
