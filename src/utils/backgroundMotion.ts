/**
 * Resolves whether the ambient background should animate.
 * A valid stored "on"/"off" wins over the system preference.
 * Returns true (animate) when reduced motion is NOT requested and no stored value.
 */
export function resolveBackgroundMotion(
  stored: string | null,
  prefersReducedMotion: boolean,
): boolean {
  if (stored === 'on') return true
  if (stored === 'off') return false
  // No valid stored value — follow system
  return !prefersReducedMotion
}

/**
 * Resolves the background intensity preference.
 * Only "calm" or "vivid" are valid; anything else defaults to "vivid".
 */
export function resolveIntensity(stored: string | null): 'calm' | 'vivid' {
  if (stored === 'calm') return 'calm'
  return 'vivid'
}
