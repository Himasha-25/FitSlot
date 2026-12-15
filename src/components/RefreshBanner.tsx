import { useState } from 'react'
import './RefreshBanner.css'

export default function RefreshBanner() {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null

  return (
    <div className="banner" role="status">
      <span>⚠️ Demo mode — all data resets on page refresh.</span>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss banner"
      >
        ✕
      </button>
    </div>
  )
}
