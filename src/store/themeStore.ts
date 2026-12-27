/**
 * Theme store — persists the user's light/dark preference.
 * This is a harmless UI preference; unlike the auth token (whose storage
 * choice is documented in authStore.ts), there is no security concern here.
 */
import { create } from 'zustand'
import { type Theme, isTheme, resolveInitialTheme } from '../utils/theme'

const STORAGE_KEY = 'fitslot-theme'

// ── Read initial value safely ─────────────────────────────────────────────────
function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function prefersDark(): boolean {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
}

// ── Apply theme to the document (called from subscribe, never during render) ──
function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-bs-theme', theme)
  document.documentElement.style.colorScheme = theme
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) {
    // Keep orange in light; darken slightly in dark for browser chrome
    meta.content = theme === 'dark' ? '#111A2E' : '#C2410C'
  }
}

// ── Store ─────────────────────────────────────────────────────────────────────
interface ThemeStore {
  theme: Theme
  /** Whether the user has made an explicit choice (stops system-follow) */
  _userChose: boolean
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
}

export const useThemeStore = create<ThemeStore>((set) => ({
  theme: resolveInitialTheme(readStored(), prefersDark()),
  _userChose: isTheme(readStored()),

  toggleTheme() {
    set((s) => {
      const next: Theme = s.theme === 'light' ? 'dark' : 'light'
      try { localStorage.setItem(STORAGE_KEY, next) } catch { /* storage blocked */ }
      return { theme: next, _userChose: true }
    })
  },

  setTheme(theme: Theme) {
    set(() => {
      try { localStorage.setItem(STORAGE_KEY, theme) } catch { /* storage blocked */ }
      return { theme, _userChose: true }
    })
  },
}))

// ── Apply theme whenever it changes (single DOM write, outside render) ────────
useThemeStore.subscribe((state) => applyTheme(state.theme))

// Apply immediately on module load (before first render)
applyTheme(useThemeStore.getState().theme)

// ── Follow system preference changes until the user makes a manual choice ─────
if (typeof window !== 'undefined') {
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const onSystemChange = (e: MediaQueryListEvent) => {
    const { _userChose } = useThemeStore.getState()
    if (!_userChose) {
      // setTheme would mark _userChose=true, so update directly
      useThemeStore.setState({ theme: e.matches ? 'dark' : 'light' })
    }
  }
  // addEventListener is preferred over deprecated addListener
  mq.addEventListener('change', onSystemChange)
  // No cleanup needed — this listener lives for the app's lifetime
}
