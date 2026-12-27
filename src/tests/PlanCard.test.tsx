import { describe, expect, it, vi, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PlanCard } from '../components/PlanCard'
import { PLANS } from '../constants/offers'
import type { Plan } from '../constants/offers'

const monthly = PLANS.find((p) => p.id === 'plan-monthly')!
const dropin = PLANS.find((p) => p.id === 'plan-dropin')!

afterEach(() => vi.restoreAllMocks())

function renderCard(plan: Plan, onChoose = vi.fn()) {
  return render(
    <MemoryRouter>
      <PlanCard plan={plan} onChoose={onChoose} />
    </MemoryRouter>,
  )
}

describe('PlanCard', () => {
  it('shows the plan name', () => {
    renderCard(monthly)
    expect(screen.getByRole('heading', { name: 'Monthly' })).toBeInTheDocument()
  })

  it('shows the formatted price', () => {
    renderCard(monthly)
    expect(screen.getByText('$49')).toBeInTheDocument()
  })

  it('shows "Most popular" badge only for the popular plan', () => {
    const { unmount } = renderCard(monthly)
    expect(screen.getByText('Most popular')).toBeInTheDocument()
    unmount()

    renderCard(dropin)
    expect(screen.queryByText('Most popular')).not.toBeInTheDocument()
  })

  it('announces included features with visually-hidden text', () => {
    renderCard(monthly)
    const included = screen.getAllByText('Included:')
    expect(included.length).toBeGreaterThan(0)
  })

  it('announces not-included features with visually-hidden text', () => {
    renderCard(monthly)
    const notIncluded = screen.getAllByText('Not included:')
    expect(notIncluded.length).toBeGreaterThan(0)
  })

  it('calls onChoose with the plan when the button is clicked', () => {
    const onChoose = vi.fn()
    renderCard(monthly, onChoose)
    fireEvent.click(screen.getByRole('button', { name: /choose monthly/i }))
    expect(onChoose).toHaveBeenCalledWith(monthly)
  })
})
