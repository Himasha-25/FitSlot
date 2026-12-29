/** Minimal shape of the Network Information API (not in TS DOM lib). */
interface NetworkInformation {
  readonly saveData: boolean
  readonly effectiveType: string | undefined
}

/** Reads navigator.connection safely — returns defaults when unavailable. */
export function getConnectionInfo(): { saveData: boolean; effectiveType: string | undefined } {
  const nav = navigator as Navigator & { connection?: NetworkInformation }
  return {
    saveData: nav.connection?.saveData ?? false,
    effectiveType: nav.connection?.effectiveType,
  }
}

const SLOW_TYPES = new Set(['slow-2g', '2g', '3g'])

export function shouldAutoplayVideo(input: {
  prefersReducedMotion: boolean
  saveData: boolean
  effectiveType: string | undefined
  isNarrowScreen: boolean
}): boolean {
  if (input.prefersReducedMotion) return false
  if (input.saveData) return false
  if (input.effectiveType !== undefined && SLOW_TYPES.has(input.effectiveType)) return false
  if (input.isNarrowScreen) return false
  return true
}
