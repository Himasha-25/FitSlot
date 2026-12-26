import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import RefreshBanner from './RefreshBanner'
import { ToastContainer } from './ToastContainer'
import { useAutoLogout } from '../hooks/useAuth'

export default function Layout() {
  // Watches token expiry and logs out + redirects when it expires.
  // Lives here (app shell) so it runs for every page without duplication.
  useAutoLogout()

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Skip link — must be first focusable element */}
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <RefreshBanner />
      <Header />
      <main id="main-content" className="container py-4 flex-grow-1">
        <Outlet />
      </main>
      <Footer />
      {/* Rendered outside <Outlet /> so toasts survive route changes */}
      <ToastContainer />
    </div>
  )
}
