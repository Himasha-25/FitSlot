/** Artificial network delay to simulate a real API */
export const delay = (ms = 400): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

/** "07:00" → "7:00 AM" */
export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}

export { isTokenExpired, getMsUntilExpiry } from './session'

/** Generate a fake token string + expiry `ttlMs` ms from now (default 1 h) */
export function generateFakeToken(ttlMs = 60 * 60 * 1000): { token: string; expiresAt: number } {
  const token = `fake-jwt-${Math.random().toString(36).slice(2)}`
  return { token, expiresAt: Date.now() + ttlMs }
}

/** Capacity percentage for progress display */
export function capacityPercent(enrolled: number, capacity: number): number {
  return Math.round((enrolled / capacity) * 100)
}
