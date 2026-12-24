import { useRef, useEffect, type ReactNode } from 'react'
import { Modal } from './Modal'
import { Button } from './Button'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  /** ReactNode so callers can pass formatted text or JSX */
  message: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** 'danger' renders a red confirm button; 'primary' renders orange */
  variant?: 'danger' | 'primary'
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Confirmation dialog built on Modal.
 *
 * Focus: for destructive (danger) dialogs the cancel button receives initial
 * focus so the keyboard path of least resistance is "keep the thing", not
 * "destroy it". For primary dialogs the confirm button gets focus.
 *
 * While loading, Escape and backdrop clicks are blocked (closeOnBackdrop=false
 * and onClose is a no-op) so the user cannot dismiss mid-mutation.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)

  // Move focus to the appropriate button when the dialog opens
  useEffect(() => {
    if (!open) return
    const id = requestAnimationFrame(() => {
      // Destructive: focus cancel so the safe action is the default keyboard path
      // Primary: focus confirm
      if (variant === 'danger') {
        cancelRef.current?.focus()
      } else {
        confirmRef.current?.focus()
      }
    })
    return () => cancelAnimationFrame(id)
  }, [open, variant])

  // While loading, block all close paths so the mutation can complete
  function handleClose() {
    if (!loading) onCancel()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      closeOnBackdrop={!loading}
      footer={
        <>
          <Button
            ref={cancelRef}
            variant="secondary"
            disabled={loading}
            onClick={handleClose}
          >
            {cancelLabel}
          </Button>
          <Button
            ref={confirmRef}
            variant={variant}
            loading={loading}
            disabled={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="mb-0">{message}</p>
    </Modal>
  )
}
