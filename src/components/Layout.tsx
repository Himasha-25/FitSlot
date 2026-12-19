import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import RefreshBanner from './RefreshBanner'

export default function Layout() {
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
    </div>
  )
}
