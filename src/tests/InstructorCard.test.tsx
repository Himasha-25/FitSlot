import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { InstructorCard } from '../components/InstructorCard'
import type { Instructor } from '../types'

const instructor: Instructor = {
  name: 'Sarah Mitchell',
  initials: 'SM',
  classCount: 3,
  types: ['Pilates', 'Yoga'],
  days: ['Monday', 'Wednesday'],
  levels: ['Beginner', 'Intermediate'],
  nextOpenSpots: 6,
}

function renderCard(i: Instructor = instructor) {
  return render(
    <MemoryRouter>
      <InstructorCard instructor={i} />
    </MemoryRouter>,
  )
}

describe('InstructorCard', () => {
  it('shows the instructor name', () => {
    renderCard()
    expect(screen.getByRole('heading', { name: 'Sarah Mitchell' })).toBeInTheDocument()
  })

  it('shows the types the instructor teaches', () => {
    renderCard()
    expect(screen.getByText('Pilates')).toBeInTheDocument()
    expect(screen.getByText('Yoga')).toBeInTheDocument()
  })

  it('shows the trainer statistics with final values available to screen readers', () => {
    renderCard()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('6')).toBeInTheDocument()
    expect(screen.getByText('classes a week')).toBeInTheDocument()
    expect(screen.getByText('spots open')).toBeInTheDocument()
  })

  it('link points to /classes?q=Sarah%20Mitchell', () => {
    renderCard()
    const link = screen.getByRole('link', { name: /View classes by Sarah Mitchell/i })
    expect(link).toHaveAttribute('href', '/classes?q=Sarah%20Mitchell')
  })

  it('link has a descriptive aria-label', () => {
    renderCard()
    expect(
      screen.getByRole('link', { name: 'View classes by Sarah Mitchell' }),
    ).toBeInTheDocument()
  })
})
