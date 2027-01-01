import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import RefreshBanner from './RefreshBanner'
import { ToastContainer } from './ToastContainer'
import { ErrorBoundary } from './ErrorBoundary'
import LoadingSpinner from './ui/LoadingSpinner'
import AmbientBackground from './AmbientBackground'
import { useSessionWatcher } from '../hooks/useSessionWatcher'
import { useScrollToTop } from '../hooks/useScrollToTop'
import { useRouteFocus } from '../hooks/useRouteFocus'

export default function Layout() {
  useSessionWatcher()
  useScrollToTop()
  useRouteFocus()
  const location = useLocation()

  return (
    <div className="d-flex flex-column min-vh-100" style={{ position: 'relative' }}>
      <AmbientBackground />
      {/* Skip link — must be first focusable element */}
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <RefreshBanner />
      <Header />

      {/*
        Level 2 boundary: wraps only the page content so the header, nav and
        footer keep working if a page crashes. resetKeys={[location.pathname]}
        clears the error automatically when the user navigates to another route.
      */}
      <ErrorBoundary resetKeys={[location.pathname]}>
        <Suspense
          fallback={
            <main
              id="main-content"
              className="container flex-grow-1 d-flex justify-content-center align-items-center"
              style={{ minHeight: '50vh' }}
            >
              <LoadingSpinner size="lg" label="Loading page…" />
            </main>
          }
        >
          <main id="main-content" className="container pt-4 flex-grow-1 page-enter" key={location.pathname}>
            <Outlet />
          </main>
        </Suspense>
      </ErrorBoundary>

      <Footer />
      {/* Rendered outside <Outlet /> so toasts survive route changes */}
      <ToastContainer />
    </div>
  )
}
