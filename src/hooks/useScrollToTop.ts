import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Scrolls to the top of the page whenever the pathname changes.
 *
 * Uses useLayoutEffect so the reset fires before the browser paints,
 * meaning the user never sees the old scroll position — even while the
 * Suspense fallback is showing for a lazy-loaded page chunk.
 *
 * POP (back/forward) navigations also scroll to top. We intentionally do
 * not attempt scroll restoration because HashRouter's history entries do
 * not carry reliable scroll positions across lazy-loaded pages.
 *
 * HashRouter stores the router path in the hash, so there is no second
 * "#anchor" segment in normal use. In-page anchor scrolling is therefore
 * not handled here; the browser's native scroll-padding-top (set in
 * global.css via --header-height) handles any <a href="#id"> links.
 */
export function useScrollToTop(): void {
  const { pathname } = useLocation()
  const isFirst = useRef(true)

  useLayoutEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    // Belt-and-suspenders for browsers that scroll documentElement or body.
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [pathname])
}
