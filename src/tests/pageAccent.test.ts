import { describe, it, expect } from 'vitest'
import { getPageAccent } from '../utils/pageAccent'

describe('getPageAccent', () => {
  it('/ → orange', () => expect(getPageAccent('/')).toBe('orange'))
  it('/classes → orange', () => expect(getPageAccent('/classes')).toBe('orange'))
  it('/classes/ (trailing slash) → orange', () => expect(getPageAccent('/classes/')).toBe('orange'))
  it('/classes/cls-001 → orange', () => expect(getPageAccent('/classes/cls-001')).toBe('orange'))
  it('/schedule → amber', () => expect(getPageAccent('/schedule')).toBe('amber'))
  it('/trainers → violet', () => expect(getPageAccent('/trainers')).toBe('violet'))
  it('/offers → orange', () => expect(getPageAccent('/offers')).toBe('orange'))
  it('/my-bookings → teal', () => expect(getPageAccent('/my-bookings')).toBe('teal'))
  it('/about → teal', () => expect(getPageAccent('/about')).toBe('teal'))
  it('/faq → teal', () => expect(getPageAccent('/faq')).toBe('teal'))
  it('/login → orange', () => expect(getPageAccent('/login')).toBe('orange'))
  it('/admin → navy', () => expect(getPageAccent('/admin')).toBe('navy'))
  it('/admin/classes → navy (nested admin path)', () => expect(getPageAccent('/admin/classes')).toBe('navy'))
  it('/admin/classes/new → navy (deeply nested)', () => expect(getPageAccent('/admin/classes/new')).toBe('navy'))
  it('/unknown → navy', () => expect(getPageAccent('/unknown')).toBe('navy'))
  it('/some/deep/unknown → navy', () => expect(getPageAccent('/some/deep/unknown')).toBe('navy'))
})
