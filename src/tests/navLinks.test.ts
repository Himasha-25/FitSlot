import { describe, it, expect } from 'vitest'
import { getNavLinks } from '../routes/navLinks'

const guest  = null
const member = { role: 'member' as const }
const admin  = { role: 'admin'  as const }

describe('getNavLinks — primary group', () => {
  it('guest sees Home, Classes and Login, no My Bookings or Admin', () => {
    const links = getNavLinks('primary', guest)
    const labels = links.map((l) => l.label)
    expect(labels).toContain('Home')
    expect(labels).toContain('Classes')
    expect(labels).toContain('Login')
    expect(labels).not.toContain('My Bookings')
    expect(labels).not.toContain('Admin')
  })

  it('member sees My Bookings and no Admin or Login', () => {
    const links = getNavLinks('primary', member)
    const labels = links.map((l) => l.label)
    expect(labels).toContain('My Bookings')
    expect(labels).not.toContain('Admin')
    expect(labels).not.toContain('Login')
  })

  it('admin sees Admin and no My Bookings or Login', () => {
    const links = getNavLinks('primary', admin)
    const labels = links.map((l) => l.label)
    expect(labels).toContain('Admin')
    expect(labels).not.toContain('My Bookings')
    expect(labels).not.toContain('Login')
  })

  it('order follows config: Home before Classes before role link', () => {
    const memberLinks = getNavLinks('primary', member).map((l) => l.label)
    expect(memberLinks.indexOf('Home')).toBeLessThan(memberLinks.indexOf('Classes'))
    expect(memberLinks.indexOf('Classes')).toBeLessThan(memberLinks.indexOf('My Bookings'))
  })

  it('unknown group returns an empty array', () => {
    // Cast to bypass TS so we can test the runtime guard
    expect(getNavLinks('unknown-group' as never, null)).toEqual([])
  })
})

describe('getNavLinks — footer-account group', () => {
  it('guest sees Login', () => {
    expect(getNavLinks('footer-account', guest).map((l) => l.label)).toContain('Login')
  })

  it('member sees My Bookings, not Login', () => {
    const labels = getNavLinks('footer-account', member).map((l) => l.label)
    expect(labels).toContain('My Bookings')
    expect(labels).not.toContain('Login')
  })

  it('admin sees Manage classes, not Login', () => {
    const labels = getNavLinks('footer-account', admin).map((l) => l.label)
    expect(labels).toContain('Manage classes')
    expect(labels).not.toContain('Login')
  })
})

describe('getNavLinks — footer-explore group', () => {
  it('returns Home and Classes for any user', () => {
    for (const user of [guest, member, admin]) {
      const labels = getNavLinks('footer-explore', user).map((l) => l.label)
      expect(labels).toContain('Home')
      expect(labels).toContain('Classes')
    }
  })
})
