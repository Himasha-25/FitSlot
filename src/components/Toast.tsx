import { useEffect, useRef, useState } from 'react'
import type { Toast as ToastType } from '../store/toastStore'

export interface ToastProps {
  toast: ToastType
  onDismiss: (id: string) => void
}

// Contrast-safe colour map — all backgrounds pass 4.5:1 with their text colour.
// success: #146C43 bg / white text (4.6:1)
// error:   #B02A37 bg / white text (5.9:1)
// info:    #1D4ED8 bg / white text (5.1:1)  — dark blue
// warning: #92400E bg / white text (5.4:1)  — amber-800 (avoids white-on-yellow fail)
const VARIANT_CONFIG = {
  success: {
    bg:       '#146C43',
    text:     '#fff',
    icon:     'bi-check-circle-fill',
    role:     'status' as const,
    title:    'Success',
  },
  error: {
    bg:       '#B02A37',
    text:     '#fff',
    icon:     'bi-exclamation-octagon-fill',
    role:     'alert' as const,
    title:    'Error',
  },
  info: {
    bg:       '#1D4ED8',
    text:     '#fff',
    icon:     'bi-info-circle-fill',
    role:     'status' as const,
    title:    'Info',
  },
  warning: {
    bg:       '#92400E',
    text:     '#fff',
    icon:     'bi-exclamation-triangle-fill',
    role:     'alert' as const,
    title:    'Warning',
  },
} as const

export function Toast({ toast, onDismiss }: ToastProps) {
  const { id, variant, message, title, durationMs } = toast
  const cfg = VARIANT_CONFIG[variant]

  // Keep onDismiss in a ref so the timer closure never captures a stale copy
  const onDismissRef = useRef(onDismiss)
  useEffect(() => { onDismissRef.current = onDismiss }, [onDismiss])

  const [paused, setPaused] = useState(false)

  // Auto-dismiss timer — depends only on id/duration/paused; never on onDismiss
  useEffect(() => {
    if (paused) return
    const timer = setTimeout(() => onDismissRef.current(id), durationMs)
    return () => clearTimeout(timer)
  }, [id, durationMs, paused])

  return (
    <div
      className="toast show border-0 mb-2 toast--enter"
      role={cfg.role}
      aria-live={cfg.role === 'status' ? 'polite' : 'assertive'}
      aria-atomic="true"
      style={{ backgroundColor: cfg.bg, color: cfg.text, minWidth: 280, maxWidth: '100%' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="toast-body d-flex align-items-start gap-2 p-3">
        <i
          className={`bi ${cfg.icon} flex-shrink-0 mt-1`}
          aria-hidden="true"
          style={{ fontSize: '1rem' }}
        />
        <div className="flex-grow-1">
          {(title ?? cfg.title) && (
            <div className="fw-semibold lh-sm mb-1">
              {title ?? cfg.title}
            </div>
          )}
          <div className="lh-sm" style={{ fontSize: '0.9rem' }}>
            {message}
          </div>
        </div>
        <button
          type="button"
          className="btn-close btn-close-white flex-shrink-0"
          aria-label="Dismiss notification"
          onClick={() => onDismiss(id)}
          style={{ filter: 'brightness(2)' }}
        />
      </div>
    </div>
  )
}
