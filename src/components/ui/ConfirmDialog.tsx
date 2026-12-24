import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'

export interface ConfirmDialogProps {
  show: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel: string
  /** While true the confirm button shows a spinner and both buttons are disabled */
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Bootstrap modal driven by React state — no Bootstrap JS bundle required.
 * Rendered via createPortal so it sits at document.body level, avoiding any
 * stacking-context or overflow:hidden clipping from ancestor elements.
 *
 * Focus management:
 *  - When opened, focus moves to the confirm button (autoFocus).
 *  - When closed, the caller is responsible for restoring focus (see MyBookingsPage).
 *  - Tab is not trapped here; Bootstrap's modal backdrop prevents pointer
 *    interaction with the page, and the dialog is small enough that a full
 *    focus-trap library is not warranted for this demo.
 */
export function ConfirmDialog({
  show,
  title,
  message,
  confirmLabel,
  cancelLabel,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const confirmRef = useRef<HTMLButtonElement>(null)

  // Move focus to the confirm button when the dialog opens
  useEffect(() => {
    if (show) {
      // rAF ensures the element is visible before focus()
      const id = requestAnimationFrame(() => confirmRef.current?.focus())
      return () => cancelAnimationFrame(id)
    }
  }, [show])

  // Close on Escape key
  useEffect(() => {
    if (!show) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !loading) onCancel()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [show, loading, onCancel])

  if (!show) return null

  return createPortal(
    <>
      {/* Backdrop */}
      <div className="modal-backdrop fade show" />

      {/* Dialog */}
      <div
        className="modal fade show d-block"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title h5" id="confirm-dialog-title">
                {title}
              </h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                disabled={loading}
                onClick={onCancel}
              />
            </div>

            <div className="modal-body">
              <p className="mb-0">{message}</p>
            </div>

            <div className="modal-footer">
              <Button
                variant="secondary"
                disabled={loading}
                onClick={onCancel}
              >
                {cancelLabel}
              </Button>
              <Button
                ref={confirmRef}
                variant="danger"
                loading={loading}
                disabled={loading}
                onClick={onConfirm}
              >
                {confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body,
  )
}
