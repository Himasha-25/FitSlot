import { describe, expect, it, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import OffersPage from '../pages/OffersPage'
import { useToastStore } from '../store/toastStore'
import { OFFERS, PLANS } from '../constants/offers'

beforeEach(() => {
  useToastStore.getState().clearToasts()
})

function renderPage() {
  return render(
    <MemoryRouter>
      <OffersPage />
    </MemoryRouter>,
  )
}

describe('OffersPage', () => {
  it('renders 3 offer card headings', () => {
    renderPage()
    OFFERS.forEach((o) => {
      expect(screen.getByRole('heading', { name: o.title })).toBeInTheDocument()
    })
  })

  it('renders 3 plan card headings', () => {
    renderPage()
    PLANS.forEach((p) => {
      expect(screen.getByRole('heading', { name: p.name })).toBeInTheDocument()
    })
  })

  it('shows the demo note', () => {
    renderPage()
    expect(screen.getByText(/no real payments are taken/i)).toBeInTheDocument()
  })

  it('adds an info toast to the store when a plan is chosen', () => {
    renderPage()
    const monthly = PLANS.find((p) => p.id === 'plan-monthly')!
    fireEvent.click(screen.getByRole('button', { name: /choose monthly/i }))
    const toasts = useToastStore.getState().toasts
    expect(toasts).toHaveLength(1)
    expect(toasts[0].variant).toBe('info')
    expect(toasts[0].message).toContain(monthly.name)
  })
})
