import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * On every pathname change:
 *  1. Moves focus to the page's <h1> using preventScroll:true so the
 *     scroll position set by useScrollToTop is never overridden.
 *  2. Announces the new page title in the existing #route-announcer live
 *     region (created once and appended to <body>).
 *
 * The h1 must have tabIndex={-1} to be programmatically focusable.
 * If no h1 is found (e.g. during the Suspense fallback) the effect retries
 * after a short delay so lazy-loaded pages are still announced.
 */
export function useRouteFocus(): void {
  const { pathname } = useLocation()
  const isFirst = useRef(true)

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }

    // Ensure the live region exists.
    let announcer = document.getElementById('route-announcer')
    if (!announcer) {
      announcer = document.createElement('div')
      announcer.id = 'route-announcer'
      announcer.setAttribute('aria-live', 'polite')
      announcer.setAttribute('aria-atomic', 'true')
      announcer.className = 'visually-hidden'
      document.body.appendChild(announcer)
    }

    function focusAndAnnounce() {
      const h1 = document.querySelector<HTMLElement>('#main-content h1')
      if (h1) {
        h1.focus({ preventScroll: true })
        if (announcer) announcer.textContent = document.title
      }
    }

    // Try immediately (page already rendered) then retry once after a tick
    // in case the lazy chunk hasn't painted yet.
    focusAndAnnounce()
    const id = setTimeout(focusAndAnnounce, 100)
    return () => clearTimeout(id)
  }, [pathname])
}
