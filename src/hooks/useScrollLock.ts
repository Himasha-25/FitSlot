import { useEffect } from 'react'

// Module-level counter: body is only unlocked when the last open modal closes.
// This handles nested modals (e.g. a confirm dialog inside a larger modal).
let lockCount = 0

// Saved body styles — shared across all lock instances so the first opener's
// values are what get restored when the last modal closes.
let savedOverflow = ''
let savedPaddingRight = ''

function lock() {
  lockCount++
  if (lockCount > 1) return // already locked by an earlier modal

  // Measure the scrollbar width before hiding overflow
  const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth

  savedOverflow = document.body.style.overflow
  savedPaddingRight = document.body.style.paddingRight

  // Add padding to compensate for the scrollbar disappearing (prevents layout jump)
  const currentPadding = parseFloat(getComputedStyle(document.body).paddingRight) || 0
  document.body.style.paddingRight = `${currentPadding + scrollbarWidth}px`
  document.body.style.overflow = 'hidden'
  document.body.classList.add('modal-open')
}

function unlock() {
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount > 0) return // other modals still open

  document.body.style.overflow = savedOverflow
  document.body.style.paddingRight = savedPaddingRight
  document.body.classList.remove('modal-open')
}

/**
 * Locks body scroll while `active` is true.
 * Compensates for scrollbar width so the layout does not jump.
 * Uses a module-level counter so multiple open modals are handled safely.
 * Cleanup runs on both deactivation and unmount.
 */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return
    lock()
    return () => unlock()
  }, [active])
}
