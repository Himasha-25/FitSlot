import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Accordion } from '../components/Accordion'

const ITEMS = [
  { id: 'a', title: 'Question A', content: <p>Answer A</p> },
  { id: 'b', title: 'Question B', content: <p>Answer B</p> },
  { id: 'c', title: 'Question C', content: <p>Answer C</p> },
]

describe('Accordion', () => {
  it('all panels start closed when no defaultOpenId', () => {
    render(<Accordion items={ITEMS} />)
    ITEMS.forEach(({ title }) => {
      const btn = screen.getByRole('button', { name: title })
      expect(btn.getAttribute('aria-expanded')).toBe('false')
    })
    // panels are hidden
    ITEMS.forEach(({ id }) => {
      const panel = document.getElementById(btn_panel_id(id))
      expect(panel?.hidden).toBe(true)
    })
  })

  it('defaultOpenId panel starts open and visible', () => {
    render(<Accordion items={ITEMS} defaultOpenId="b" />)
    const btn = screen.getByRole('button', { name: 'Question B' })
    expect(btn.getAttribute('aria-expanded')).toBe('true')
    const panelId = btn.getAttribute('aria-controls')!
    expect(document.getElementById(panelId)?.hidden).toBe(false)
  })

  it('clicking a header opens it (aria-expanded true, panel visible)', () => {
    render(<Accordion items={ITEMS} />)
    const btn = screen.getByRole('button', { name: 'Question A' })
    fireEvent.click(btn)
    expect(btn.getAttribute('aria-expanded')).toBe('true')
    const panelId = btn.getAttribute('aria-controls')!
    expect(document.getElementById(panelId)?.hidden).toBe(false)
  })

  it('allowMultiple=false: opening second closes first', () => {
    render(<Accordion items={ITEMS} allowMultiple={false} />)
    const btnA = screen.getByRole('button', { name: 'Question A' })
    const btnB = screen.getByRole('button', { name: 'Question B' })
    fireEvent.click(btnA)
    expect(btnA.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(btnB)
    expect(btnA.getAttribute('aria-expanded')).toBe('false')
    expect(btnB.getAttribute('aria-expanded')).toBe('true')
  })

  it('allowMultiple=true: both panels stay open', () => {
    render(<Accordion items={ITEMS} allowMultiple />)
    const btnA = screen.getByRole('button', { name: 'Question A' })
    const btnB = screen.getByRole('button', { name: 'Question B' })
    fireEvent.click(btnA)
    fireEvent.click(btnB)
    expect(btnA.getAttribute('aria-expanded')).toBe('true')
    expect(btnB.getAttribute('aria-expanded')).toBe('true')
  })

  it('ArrowDown moves focus to next header; End jumps to last; Home to first', () => {
    render(<Accordion items={ITEMS} />)
    const [btnA, btnB, btnC] = ITEMS.map(({ title }) =>
      screen.getByRole('button', { name: title }),
    )
    btnA.focus()
    fireEvent.keyDown(btnA, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(btnB)
    fireEvent.keyDown(btnB, { key: 'End' })
    expect(document.activeElement).toBe(btnC)
    fireEvent.keyDown(btnC, { key: 'Home' })
    expect(document.activeElement).toBe(btnA)
  })

  it('ArrowUp wraps from first to last', () => {
    render(<Accordion items={ITEMS} />)
    const [btnA, , btnC] = ITEMS.map(({ title }) =>
      screen.getByRole('button', { name: title }),
    )
    btnA.focus()
    fireEvent.keyDown(btnA, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(btnC)
  })

  it('each button aria-controls matches a panel id', () => {
    render(<Accordion items={ITEMS} />)
    ITEMS.forEach(({ title }) => {
      const btn = screen.getByRole('button', { name: title })
      const panelId = btn.getAttribute('aria-controls')
      expect(panelId).toBeTruthy()
      expect(document.getElementById(panelId!)).not.toBeNull()
    })
  })
})

// Helper: derive panel id from the button's aria-controls after render
function btn_panel_id(itemId: string): string {
  // We can't know the useId prefix, so look it up via the button
  const btn = document.querySelector(`[aria-controls*="${itemId}"]`)
  return btn?.getAttribute('aria-controls') ?? ''
}
