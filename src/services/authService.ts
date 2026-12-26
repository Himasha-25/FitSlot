import type { User, AuthUser } from '../types'
import { delay, generateFakeToken } from '../utils'
import { API_URLS } from './config'

const _raw = Number(import.meta.env.VITE_TOKEN_TTL_SECONDS)
export const TOKEN_TTL_MS = (_raw > 0 ? _raw : 1800) * 1000

async function fetchUsers(): Promise<User[]> {
  await delay(300)
  const res = await fetch(API_URLS.users)
  if (!res.ok) throw new Error('Failed to load users')
  return res.json() as Promise<User[]>
}

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    const users = await fetchUsers()
    const user = users.find(
      (u) => u.email === email && u.password === password
    )
    if (!user) throw new Error('Invalid email or password')

    const { token, expiresAt } = generateFakeToken(TOKEN_TTL_MS)
    // Return AuthUser — password is intentionally excluded
    return { id: user.id, name: user.name, email: user.email, role: user.role, token, expiresAt }
  },

  async getUserBookings(userId: string): Promise<string[]> {
    const users = await fetchUsers()
    return users.find((u) => u.id === userId)?.bookings ?? []
  },
}
