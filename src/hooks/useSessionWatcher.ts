import { useEffect } from 'react'
import { useAuthStore } from '../store/authStore'

/**
 * Calls checkSession() when the tab becomes visible or the window regains
 * focus — covers the case where timers were frozen during sleep or background.
 * Uses getState() so there are no reactive dependencies and no re-renders.
 */
export function useSessionWatcher(): void {
  useEffect(() => {
    function check(): void {
      useAuthStore.getState().checkSession()
    }

    function onVisibilityChange(): void {
      if (document.visibilityState === 'visible') check()
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('focus', check)

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('focus', check)
    }
  }, [])
}
