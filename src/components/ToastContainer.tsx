import { useToastStore } from '../store/toastStore'
import { Toast } from './Toast'

/**
 * Rendered once in Layout (outside <Outlet />) so it survives route changes.
 * z-index 1060 sits above Bootstrap's modal backdrop (1055).
 * On mobile (< md) the container spans full width at the bottom.
 * On md+ it anchors to the bottom-end corner.
 * Newest toast is closest to the bottom — toasts are appended to the end of
 * the array, so we render them in order (last = bottom = newest).
 */
export function ToastContainer() {
  const toasts      = useToastStore((s) => s.toasts)
  const dismissToast = useToastStore((s) => s.dismissToast)

  if (toasts.length === 0) return null

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="off"  /* individual toasts carry their own live regions */
      style={{ zIndex: 1060 }}
      className="toast-container position-fixed bottom-0 end-0 p-3 pb-safe"
    >
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={dismissToast} />
      ))}
    </div>
  )
}
