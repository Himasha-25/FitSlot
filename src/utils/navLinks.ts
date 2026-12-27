/**
 * @deprecated Import from 'src/routes/navLinks' directly.
 * This file re-exports for backward compatibility.
 */
export type { Role as UserRole, NavLinkItem as NavLinkDef } from '../routes/navLinks'
export { getNavLinks } from '../routes/navLinks'

import { getNavLinks } from '../routes/navLinks'
import type { Role } from '../routes/navLinks'

/** @deprecated Use getNavLinks('footer-explore', null) */
export const PUBLIC_NAV_LINKS = getNavLinks('footer-explore', null)

/** @deprecated Use getNavLinks('footer-account', user) */
export function getAccountLinks(role: Role) {
  return getNavLinks('footer-account', role ? { role } : null)
}

/** @deprecated Use getNavLinks('primary', user) */
export function getPrimaryNavLinks(role: Role) {
  return getNavLinks('primary', role ? { role } : null)
}
