/**
 * Toasts live in global Zustand state because they can be triggered from
 * anywhere (mutations, auth callbacks, timers) but are rendered exactly once
 * in the Layout. Modal-open state stays local because only one component owns
 * and controls it.
 */
import { create } from 'zustand'

export type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  variant: ToastVariant
  message: string
  title?: string
  durationMs: number
}

interface ToastInput {
  variant: ToastVariant
  message: string
  title?: string
  durationMs?: number
}

const DEFAULT_DURATION: Record<ToastVariant, number> = {
  success: 5000,
  info:    5000,
  warning: 7000,
  error:   8000,
}

const MAX_TOASTS = 3

let counter = 0
function nextId(): string {
  return `toast-${++counter}`
}

// ── Pure helpers (exported for unit tests) ───────────────────────────────────

export function addToast(list: Toast[], input: ToastInput): Toast[] {
  // Ignore exact duplicate already visible
  const isDuplicate = list.some(
    (t) => t.variant === input.variant && t.message === input.message,
  )
  if (isDuplicate) return list

  const toast: Toast = {
    id:         nextId(),
    variant:    input.variant,
    message:    input.message,
    title:      input.title,
    durationMs: input.durationMs ?? DEFAULT_DURATION[input.variant],
  }

  const next = [...list, toast]
  // Drop oldest when over the limit
  return next.length > MAX_TOASTS ? next.slice(next.length - MAX_TOASTS) : next
}

export function removeToast(list: Toast[], id: string): Toast[] {
  return list.filter((t) => t.id !== id)
}

// ── Store ─────────────────────────────────────────────────────────────────────

interface ToastStore {
  toasts: Toast[]
  showToast: (input: ToastInput) => string
  dismissToast: (id: string) => void
  clearToasts: () => void
}

export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],

  showToast: (input) => {
    // Check for duplicate before generating an id
    const current = get().toasts
    const isDuplicate = current.some(
      (t) => t.variant === input.variant && t.message === input.message,
    )
    if (isDuplicate) {
      // Return the existing toast's id
      return current.find(
        (t) => t.variant === input.variant && t.message === input.message,
      )!.id
    }

    const toast: Toast = {
      id:         nextId(),
      variant:    input.variant,
      message:    input.message,
      title:      input.title,
      durationMs: input.durationMs ?? DEFAULT_DURATION[input.variant],
    }

    set((s) => ({ toasts: addToast(s.toasts, toast) }))
    return toast.id
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: removeToast(s.toasts, id) })),

  clearToasts: () => set({ toasts: [] }),
}))
