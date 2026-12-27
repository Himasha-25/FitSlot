import { useState, useEffect, useRef, useId } from 'react'
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { Button } from './ui/Button'
import { useThemeStore } from '../store/themeStore'
import { useScrolled } from '../hooks/useScrolled'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const { info } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const scrolled = useScrolled()

  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)

  const [announcement, setAnnouncement] = useState('')

  const menuId = useId()
  const togglerRef = useRef<HTMLButtonElement>(null)

  // Close on route change
  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  // Escape closes menu and returns focus to toggler
  useEffect(() => {
    if (!menuOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        togglerRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  // Click outside closes menu (only while open)
  useEffect(() => {
    if (!menuOpen) return
    function onPointerDown(e: PointerEvent) {
      const header = togglerRef.current?.closest('header')
      if (header && !header.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [menuOpen])

  function handleLogout() {
    logout()
    info('You have been logged out.')
    navigate('/login')
  }

  function handleToggleTheme() {
    toggleTheme()
    setAnnouncement(theme === 'light' ? 'Dark mode on' : 'Light mode on')
  }

  function closeMenu() { setMenuOpen(false) }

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
    <header className={`site-header-sticky${scrolled ? ' site-header-sticky--scrolled' : ''}`}>
      <span className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>

      <nav className="navbar navbar-expand-lg site-header">
        <div className="container">
          <Link to="/" className="navbar-brand brand-wordmark">
            <span className="brand-mark" aria-hidden="true">
              <i className="bi bi-lightning-charge-fill" />
            </span>
            FitSlot
          </Link>

          <div className="d-flex align-items-center gap-2 d-lg-none">
            {toggleBtn}
            <button
              ref={togglerRef}
              className="nav-hamburger"
              type="button"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <i
                className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} nav-hamburger__icon`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Desktop nav — always visible ≥lg */}
          <div className="collapse navbar-collapse d-none d-lg-flex" id={menuId}>
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/classes" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                  Classes
                </NavLink>
              </li>
              {role === 'member' && (
                <li className="nav-item">
                  <NavLink to="/my-bookings" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                    My Bookings
                  </NavLink>
                </li>
              )}
              {role === 'admin' && (
                <li className="nav-item">
                  <NavLink to="/admin/classes" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                    Admin
                  </NavLink>
                </li>
              )}
            </ul>
            <div className="d-flex align-items-center gap-2">
              <span className="d-none d-lg-inline-flex">{toggleBtn}</span>
              {role ? (
                <>
                  <span className="small text-muted">{user?.name}</span>
                  <Button variant="secondary" size="sm" onClick={handleLogout}>Logout</Button>
                </>
              ) : (
                <NavLink to="/login" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
                  Login
                </NavLink>
              )}
            </div>
          </div>

          {/* Mobile panel — rendered below the bar, animated */}
          <div
            id={menuId}
            className={`mobile-nav-panel${menuOpen ? ' mobile-nav-panel--open' : ''}`}
            aria-hidden={!menuOpen}
          >
            <ul className="navbar-nav">
              <li className="nav-item">
                <NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')} onClick={closeMenu}>
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/classes" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')} onClick={closeMenu}>
                  Classes
                </NavLink>
              </li>
              {role === 'member' && (
                <li className="nav-item">
                  <NavLink to="/my-bookings" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')} onClick={closeMenu}>
                    My Bookings
                  </NavLink>
                </li>
              )}
              {role === 'admin' && (
                <li className="nav-item">
                  <NavLink to="/admin/classes" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')} onClick={closeMenu}>
                    Admin
                  </NavLink>
                </li>
              )}
            </ul>

            <hr className="mobile-nav-panel__divider" />

            <div className="d-flex align-items-center gap-2 px-3 pb-2">
              {role ? (
                <>
                  <span className="small text-muted flex-grow-1">{user?.name}</span>
                  <Button variant="secondary" size="sm" onClick={() => { closeMenu(); handleLogout() }}>
                    Logout
                  </Button>
                </>
              ) : (
                <NavLink to="/login" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')} onClick={closeMenu}>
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
