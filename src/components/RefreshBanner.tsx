import { useState } from 'react'

export default function RefreshBanner() {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null

  return (
    <div
      className="alert alert-warning mb-0 rounded-0 text-center py-2 d-flex align-items-center justify-content-center gap-2"
      role="status"
    >
      <span>⚠️ Demo mode — all data resets on page refresh.</span>
      <button
        type="button"
        className="btn-close btn-sm ms-2"
        aria-label="Dismiss banner"
        onClick={() => setDismissed(true)}
      />
    </div>
  )
}
