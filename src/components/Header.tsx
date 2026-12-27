import { useState, useEffect } from 'react'
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { Button } from './ui/Button'
import { useThemeStore } from '../store/themeStore'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const { info } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)

  // Announcement text for the polite live region — updated after toggle
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  function handleLogout() {
    logout()
    info('You have been logged out.')
    navigate('/login')
  }

  function handleToggleTheme() {
    toggleTheme()
    // Announce the NEW state (after toggle, theme will flip)
    setAnnouncement(theme === 'light' ? 'Dark mode on' : 'Light mode on')
  }

  const role = user?.role ?? null
  const isDark = theme === 'dark'

  const toggleBtn = (
    <button
      type="button"
      className="theme-toggle"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={handleToggleTheme}
    >
      <i className={`bi ${isDark ? 'bi-sun-fill' : 'bi-moon-fill'}`} aria-hidden="true" />
    </button>
  )

  return (
    <header>
      {/* Polite live region — announces theme change without moving focus */}
      <span
        className="visually-hidden"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </span>

      <nav className="navbar navbar-expand-md site-header">
        <div className="container">
          {/* Brand: orange rounded-square icon + wordmark */}
          <Link to="/" className="navbar-brand brand-wordmark">
            <span className="brand-mark" aria-hidden="true">
              <i className="bi bi-lightning-charge-fill" />
            </span>
            FitSlot
          </Link>

          <div className="d-flex align-items-center gap-2 d-md-none">
            {/* Toggle visible on mobile outside the collapsed menu */}
            {toggleBtn}
            <button
              className="navbar-toggler"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="main-navbar"
              aria-label="Toggle navigation"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="navbar-toggler-icon" />
            </button>
          </div>

          <div
            className={`collapse navbar-collapse${menuOpen ? ' show' : ''}`}
            id="main-navbar"
          >
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
                  onClick={() => setMenuOpen(false)}
                >
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/classes"
                  className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
                  onClick={() => setMenuOpen(false)}
                >
                  Classes
                </NavLink>
              </li>
              {role === 'member' && (
                <li className="nav-item">
                  <NavLink
                    to="/my-bookings"
                    className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
                    onClick={() => setMenuOpen(false)}
                  >
                    My Bookings
                  </NavLink>
                </li>
              )}
              {role === 'admin' && (
                <li className="nav-item">
                  <NavLink
                    to="/admin/classes"
                    className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
                    onClick={() => setMenuOpen(false)}
                  >
                    Admin
                  </NavLink>
                </li>
              )}
            </ul>

            <div className="d-flex align-items-center gap-2">
              {/* Toggle visible on desktop inside the nav */}
              <span className="d-none d-md-inline-flex">{toggleBtn}</span>

              {role ? (
                <>
                  <span className="small text-muted">{user?.name}</span>
                  <Button variant="secondary" size="sm" onClick={handleLogout}>
                    Logout
                  </Button>
                </>
              ) : (
                <NavLink
                  to="/login"
                  className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </NavLink>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
