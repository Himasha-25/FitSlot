/**
 * Stable helpers for firing toasts from event handlers and mutation callbacks.
 * NEVER call these during render — they call set() which would trigger
 * "Cannot update a component while rendering a different component".
 * Each action is selected individually so the returned object is referentially
 * stable and safe to use in useEffect dependency arrays.
 */
import { useToastStore } from '../store/toastStore'

export function useToast() {
  const showToast   = useToastStore((s) => s.showToast)
  const dismissToast = useToastStore((s) => s.dismissToast)

  return {
    success: (message: string, title?: string) =>
      showToast({ variant: 'success', message, title }),
    error: (message: string, title?: string) =>
      showToast({ variant: 'error', message, title }),
    info: (message: string, title?: string) =>
      showToast({ variant: 'info', message, title }),
    warning: (message: string, title?: string) =>
      showToast({ variant: 'warning', message, title }),
    dismiss: (id: string) => dismissToast(id),
  }
}
