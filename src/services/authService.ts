import type { User, AuthUser } from '../types'
import { delay, generateFakeToken } from '../utils'

// Single source of truth for the JSON path
const USERS_URL = '/fitslot/data/users.json'

async function fetchUsers(): Promise<User[]> {
  await delay(300)
  const res = await fetch(USERS_URL)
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

    const { token, expiresAt } = generateFakeToken()
    // Return AuthUser — password is intentionally excluded
    return { id: user.id, name: user.name, email: user.email, role: user.role, token, expiresAt }
  },

  async getUserBookings(userId: string): Promise<string[]> {
    const users = await fetchUsers()
    return users.find((u) => u.id === userId)?.bookings ?? []
  },
}
