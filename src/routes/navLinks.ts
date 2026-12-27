export type NavGroup = 'primary' | 'footer-explore' | 'footer-account' | 'footer-about'

export type Role = 'member' | 'admin' | null

export interface NavLinkItem {
  to: string
  label: string
  group: NavGroup
  roles?: Role[]
  guestOnly?: boolean
  end?: boolean
  icon?: string
}

/**
 * Single source of truth for all navigation links.
 * Add new entries here when new pages are created.
 */
const NAV_CONFIG: NavLinkItem[] = [
  // ── Primary nav (header) ──────────────────────────────────────────────────
  { to: '/',              label: 'Home',           group: 'primary',        end: true },
  { to: '/classes',       label: 'Classes',        group: 'primary' },
  { to: '/schedule',      label: 'Schedule',       group: 'primary' },
  { to: '/trainers',      label: 'Trainers',       group: 'primary' },
  { to: '/offers',        label: 'Offers',         group: 'primary' },
  { to: '/my-bookings',   label: 'My Bookings',    group: 'primary',        roles: ['member'] },
  { to: '/admin/classes', label: 'Admin',          group: 'primary',        roles: ['admin'] },
  { to: '/login',         label: 'Login',          group: 'primary',        guestOnly: true },

  // ── Footer — Explore column ───────────────────────────────────────────────
  { to: '/',              label: 'Home',           group: 'footer-explore', end: true },
  { to: '/classes',       label: 'Classes',        group: 'footer-explore' },
  { to: '/schedule',      label: 'Schedule',       group: 'footer-explore' },
  { to: '/trainers',      label: 'Trainers',       group: 'footer-explore' },
  { to: '/offers',        label: 'Offers',         group: 'footer-explore' },

  // ── Footer — Your account column ─────────────────────────────────────────
  { to: '/login',         label: 'Login',          group: 'footer-account', guestOnly: true },
  { to: '/my-bookings',   label: 'My Bookings',    group: 'footer-account', roles: ['member'] },
  { to: '/admin/classes', label: 'Manage classes', group: 'footer-account', roles: ['admin'] },

  // ── Footer — About column ─────────────────────────────────────────────────
  { to: '/about',         label: 'About',          group: 'footer-about' },
  { to: '/faq',           label: 'FAQ',            group: 'footer-about' },
]

/**
 * Returns the ordered list of links for a given group, filtered by role.
 * Pure function — no side effects, no `any`.
 */
export function getNavLinks(
  group: NavGroup,
  user: { role: Role } | null,
): NavLinkItem[] {
  const role: Role = user?.role ?? null

  return NAV_CONFIG.filter((item) => {
    if (item.group !== group) return false
    if (item.guestOnly) return role === null
    if (item.roles)     return item.roles.includes(role)
    return true
  })
}
