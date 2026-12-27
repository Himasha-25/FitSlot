import { useState, useEffect } from 'react'
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { Button } from './ui/Button'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const { info } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  function handleLogout() {
    logout()
    info('You have been logged out.')
    navigate('/login')
  }

  const role = user?.role ?? null

  return (
    <header>
      <nav className="navbar navbar-expand-md site-header">
        <div className="container">
          {/* Brand: orange rounded-square icon + wordmark */}
          <Link to="/" className="navbar-brand brand-wordmark">
            <span className="brand-mark" aria-hidden="true">
              <i className="bi bi-lightning-charge-fill" />
            </span>
            FitSlot
          </Link>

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
