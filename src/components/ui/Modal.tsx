import { useEffect, useRef, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { useScrollLock } from '../../hooks/useScrollLock'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  closeOnBackdrop?: boolean
}

const SIZE_CLASS: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'modal-sm',
  md: '',
  lg: 'modal-lg',
}

/**
 * Bootstrap modal controlled entirely by React state — no Bootstrap JS.
 * Rendered via createPortal to avoid stacking-context / overflow clipping.
 *
 * Accessibility contract:
 *  - role="dialog" + aria-modal="true" + aria-labelledby + aria-describedby
 *  - Focus moves into the dialog on open; returns to the trigger on close
 *  - Tab/Shift+Tab trapped inside via useFocusTrap
 *  - Escape closes (unless caller blocks it — e.g. while loading)
 *  - document.body gets "modal-open" to lock page scroll while open
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
}: ModalProps) {
  const titleId = useId()
  const bodyId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)

  // Keep onClose in a ref so effects never depend on an unstable callback
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  // Lock body scroll while open; compensates for scrollbar width (no layout jump)
  useScrollLock(open)

  // Save the element that had focus before the modal opened so we can restore it
  const previousFocusRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement

      // Move focus into the dialog after the portal has painted
      const id = requestAnimationFrame(() => {
        const focusable = dialogRef.current?.querySelector<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
        focusable?.focus()
      })
      return () => cancelAnimationFrame(id)
    } else {
      // Return focus to the element that opened the modal
      previousFocusRef.current?.focus()
    }
  }, [open])

  // Focus trap + Escape via the shared hook
  useFocusTrap(dialogRef, open, () => onCloseRef.current())

  if (!open) return null

  function handleBackdropClick() {
    if (closeOnBackdrop) onCloseRef.current()
  }

  const sizeClass = SIZE_CLASS[size]

  return createPortal(
    <>
      {/* Backdrop — sits behind the dialog */}
      <div
        className="modal-backdrop show modal-backdrop--anim"
        onClick={handleBackdropClick}
        aria-hidden="true"
      />

      {/* Modal wrapper — d-block makes it visible without Bootstrap JS */}
      <div
        className="modal d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        // Stop clicks on the dialog itself from bubbling to the backdrop wrapper
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={['modal-dialog modal-dialog-centered modal-dialog--anim', sizeClass]
            .filter(Boolean)
            .join(' ')}
        >
          <div className="modal-content" ref={dialogRef}>
            <div className="modal-header">
              <h2 className="modal-title h5" id={titleId}>
                {title}
              </h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => onCloseRef.current()}
              />
            </div>

            <div className="modal-body" id={bodyId}>
              {children}
            </div>

            {footer && <div className="modal-footer">{footer}</div>}
          </div>
        </div>
      </div>
    </>,
    document.body,
  )
}
