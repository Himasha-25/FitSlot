/** Role-based nav links shared between Header and Footer. */
export type UserRole = 'member' | 'admin' | null

export interface NavLinkDef {
  to: string
  label: string
}

/** Links always shown in the main nav (public). */
export const PUBLIC_NAV_LINKS: NavLinkDef[] = [
  { to: '/', label: 'Home' },
  { to: '/classes', label: 'Classes' },
]

/** Extra links shown per role in the "Your account" footer column. */
export function getAccountLinks(role: UserRole): NavLinkDef[] {
  if (role === 'member') return [{ to: '/my-bookings', label: 'My Bookings' }]
  if (role === 'admin')  return [{ to: '/admin/classes', label: 'Manage classes' }]
  return [{ to: '/login', label: 'Login' }]
}

/** Primary nav links (public + role-specific) used in the header. */
export function getPrimaryNavLinks(role: UserRole): NavLinkDef[] {
  if (role === 'member') return [...PUBLIC_NAV_LINKS, { to: '/my-bookings', label: 'My Bookings' }]
  if (role === 'admin')  return [...PUBLIC_NAV_LINKS, { to: '/admin/classes', label: 'Admin' }]
  return PUBLIC_NAV_LINKS
}
