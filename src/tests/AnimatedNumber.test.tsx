import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { AnimatedNumber } from '../components/AnimatedNumber'

afterEach(() => { vi.restoreAllMocks() })

describe('AnimatedNumber', () => {
  it('visually-hidden span always contains the final value', () => {
    render(<AnimatedNumber value={42} />)
    const hidden = document.querySelector('.visually-hidden')
    expect(hidden?.textContent).toBe('42')
  })

  it('animated span is aria-hidden', () => {
    const { container } = render(<AnimatedNumber value={7} />)
    const outer = container.querySelector('span[style]') ?? container.querySelector('span')
    const animated = outer?.querySelector('[aria-hidden="true"]')
    expect(animated).toBeInTheDocument()
  })

  it('passes className to the outer span', () => {
    const { container } = render(<AnimatedNumber value={5} className="my-class" />)
    expect(container.querySelector('.my-class')).toBeInTheDocument()
  })
})
