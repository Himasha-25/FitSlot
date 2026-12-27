export type Theme = 'light' | 'dark'

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

/**
 * Determines the initial theme:
 * 1. A valid stored value wins (user's explicit choice).
 * 2. Otherwise the OS preference.
 * 3. Otherwise "light".
 */
export function resolveInitialTheme(
  stored: string | null,
  prefersDark: boolean,
): Theme {
  if (isTheme(stored)) return stored
  return prefersDark ? 'dark' : 'light'
}
