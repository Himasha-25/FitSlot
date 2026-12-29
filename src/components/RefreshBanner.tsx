import { useState } from 'react'

export default function RefreshBanner() {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null

  return (
    <div
      className="alert alert-warning mb-0 rounded-0 text-center d-flex align-items-center justify-content-center gap-2
                 py-1 py-sm-2 small"
      role="status"
      data-refresh-banner
    >
      {/* Short text on mobile, full text from sm up */}
      <span>
        <span className="d-sm-none">⚠️ Demo mode: data resets on refresh.</span>
        <span className="d-none d-sm-inline">⚠️ Demo mode — all data resets on page refresh.</span>
      </span>
      <button
        type="button"
        className="btn-close btn-sm ms-1"
        aria-label="Close"
        onClick={() => setDismissed(true)}
      />
    </div>
  )
}
