/**
 * Pure session-expiry helpers.
 * `now` is always passed in so callers control the clock (easy to test).
 */

export function isTokenExpired(expiresAt: number | null, now: number): boolean {
  if (expiresAt === null) return true
  return now >= expiresAt
}

export function getMsUntilExpiry(expiresAt: number | null, now: number): number {
  if (expiresAt === null) return 0
  return Math.max(0, expiresAt - now)
}
