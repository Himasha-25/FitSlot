import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import FaqPage from '../pages/FaqPage'
import { FAQ_ITEMS } from '../constants/faq'

function renderFaq() {
  return render(
    <MemoryRouter>
      <FaqPage />
    </MemoryRouter>,
  )
}

describe('FaqPage', () => {
  it('renders exactly one h1', () => {
    renderFaq()
    expect(document.querySelectorAll('h1')).toHaveLength(1)
  })

  it('renders one accordion button per FAQ question', () => {
    renderFaq()
    FAQ_ITEMS.forEach(({ question }) => {
      expect(screen.getByRole('button', { name: question })).toBeTruthy()
    })
  })

  it('has a link to /classes and a link to /about', () => {
    renderFaq()
    expect(screen.getByRole('link', { name: /browse classes/i })).toBeTruthy()
    expect(screen.getByRole('link', { name: /about fitslot/i })).toBeTruthy()
  })
})
