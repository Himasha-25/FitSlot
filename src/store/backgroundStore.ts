/**
 * Background animation + intensity store.
 * Harmless UI preference — unrelated to the auth token storage decision.
 * Persists "on"/"off" under "fitslot-bg-motion" and
 * "calm"/"vivid" under "fitslot-bg-intensity" in localStorage.
 */
import { create } from 'zustand'
import { resolveBackgroundMotion, resolveIntensity } from '../utils/backgroundMotion'

const MOTION_KEY    = 'fitslot-bg-motion'
const INTENSITY_KEY = 'fitslot-bg-intensity'

function readStored(key: string): string | null {
  try { return localStorage.getItem(key) } catch { return null }
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface BackgroundStore {
  animated:  boolean
  intensity: 'calm' | 'vivid'
  /** Whether the user has made an explicit motion choice (stops system-follow) */
  _userChose: boolean
  toggleAnimated: () => void
  setAnimated:    (value: boolean) => void
  setIntensity:   (value: 'calm' | 'vivid') => void
}

export const useBackgroundStore = create<BackgroundStore>((set) => ({
  animated:  resolveBackgroundMotion(readStored(MOTION_KEY), prefersReducedMotion()),
  intensity: resolveIntensity(readStored(INTENSITY_KEY)),
  _userChose: readStored(MOTION_KEY) === 'on' || readStored(MOTION_KEY) === 'off',

  toggleAnimated() {
    set((s) => {
      const next = !s.animated
      try { localStorage.setItem(MOTION_KEY, next ? 'on' : 'off') } catch { /* storage blocked */ }
      return { animated: next, _userChose: true }
    })
  },

  setAnimated(value: boolean) {
    set(() => {
      try { localStorage.setItem(MOTION_KEY, value ? 'on' : 'off') } catch { /* storage blocked */ }
      return { animated: value, _userChose: true }
    })
  },

  setIntensity(value: 'calm' | 'vivid') {
    set(() => {
      try { localStorage.setItem(INTENSITY_KEY, value) } catch { /* storage blocked */ }
      return { intensity: value }
    })
  },
}))

// Follow live system preference changes until the user makes a manual choice
if (typeof window !== 'undefined') {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', (e: MediaQueryListEvent) => {
    const { _userChose } = useBackgroundStore.getState()
    if (!_userChose) {
      useBackgroundStore.setState({ animated: !e.matches })
    }
  })
}
