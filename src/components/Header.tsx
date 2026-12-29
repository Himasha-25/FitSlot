import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { useScrolled } from '../hooks/useScrolled'
import { useScrollLock } from '../hooks/useScrollLock'
import { useInertWhileOpen } from '../hooks/useInertWhileOpen'
import { useThemeStore } from '../store/themeStore'
import { getNavLinks } from '../routes/navLinks'
import { Button } from './ui/Button'

export default function Header() {
  const [menuOpenForLocation, setMenuOpenForLocation] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 1199.98px)').matches
      : false,
  )
  const [announcement, setAnnouncement] = useState('')
  const { user, logout } = useAuth()
  const { info } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  // Scoping open state to this location closes the panel on navigation without a sync effect.
  const menuOpen = menuOpenForLocation === location.key
  const scrolled = useScrolled()
  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)
  const menuId = useId()
  const togglerRef = useRef<HTMLButtonElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const role = user?.role ?? null
  const navLinks = getNavLinks('primary', user)

  // Lock body scroll and make page content inert while the mobile menu is open
  useScrollLock(menuOpen)
  useInertWhileOpen(menuOpen)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(max-width: 1199.98px)')
    const updateViewport = () => setIsMobile(query.matches)
    query.addEventListener('change', updateViewport)
    return () => query.removeEventListener('change', updateViewport)
  }, [])

  // Escape key closes the menu
  useEffect(() => {
    if (!menuOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpenForLocation(null)
        togglerRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  // Close menu when viewport grows past the xl breakpoint (rotation / resize)
  useEffect(() => {
    if (!menuOpen || typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(min-width: 1200px)')
    function onDesktop(e: MediaQueryListEvent) {
      if (e.matches) setMenuOpenForLocation(null)
    }
    query.addEventListener('change', onDesktop)
    return () => query.removeEventListener('change', onDesktop)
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

  function renderNavLinks() {
    return navLinks.map(({ to, label }) => (
      <li className="nav-item" key={to}>
        <NavLink
          to={to}
          end={to === '/'}
          className={({ isActive }) => `site-header__link${isActive ? ' active' : ''}`}
          onClick={() => setMenuOpenForLocation(null)}
        >
          {label}
        </NavLink>
      </li>
    ))
  }

  const themeButton = (
    <button
      type="button"
      className="theme-toggle site-header__icon-button"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={handleToggleTheme}
    >
      <i className={`bi ${theme === 'dark' ? 'bi-sun-fill' : 'bi-moon-fill'}`} aria-hidden="true" />
    </button>
  )

  const bookLink = (
    <Link to="/classes" className="btn btn-primary site-header__cta" onClick={() => setMenuOpenForLocation(null)}>
      Book a class
      <i className="bi bi-arrow-right" aria-hidden="true" />
    </Link>
  )

  return (
    <header
      ref={headerRef}
      className={`site-header-sticky${scrolled ? ' site-header-sticky--scrolled' : ''}`}
    >
      <span className="visually-hidden" aria-live="polite" aria-atomic="true">{announcement}</span>

      {/* Backdrop rendered via portal onto body so it sits outside the header's
          stacking context — prevents backdrop-filter from blurring the navbar itself. */}
      {menuOpen && createPortal(
        <div
          className="mobile-nav-backdrop"
          aria-hidden="true"
          onClick={() => setMenuOpenForLocation(null)}
        />,
        document.body,
      )}

      <div className="container site-header-container">
        <div className="site-header-pill">
          <Link to="/" className="brand-wordmark site-header__brand" aria-label="FitSlot home">
            <span className="brand-mark" aria-hidden="true">
              <i className="bi bi-lightning-charge-fill" />
            </span>
            <span>FitSlot</span>
          </Link>

          <nav className="site-header__desktop-nav" aria-label="Main" aria-hidden={isMobile} inert={isMobile}>
            <ul className="navbar-nav flex-row">{renderNavLinks()}</ul>
          </nav>

          <div className="site-header__actions">
            {themeButton}
            <div className="site-header__desktop-account" aria-hidden={isMobile} inert={isMobile}>
              {role && (
                <>
                  <span className="site-header__username text-truncate" title={user?.name}>{user?.name}</span>
                  <Button variant="secondary" size="sm" className="site-header__logout" onClick={handleLogout}>Logout</Button>
                </>
              )}
              {bookLink}
            </div>
            <button
              ref={togglerRef}
              type="button"
              className="nav-hamburger site-header__menu-toggle"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpenForLocation(menuOpen ? null : location.key)}
            >
              <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} nav-hamburger__icon`} aria-hidden="true" />
            </button>
          </div>

          <div
            id={menuId}
            className={`mobile-nav-panel${menuOpen ? ' mobile-nav-panel--open' : ''}`}
            aria-hidden={!isMobile || !menuOpen}
            inert={!isMobile || !menuOpen}
          >
            <nav className="site-header__mobile-nav" aria-label="Main" aria-hidden={!isMobile} inert={!isMobile}>
              <ul className="navbar-nav">{renderNavLinks()}</ul>
            </nav>
            <div className="site-header__mobile-account">
              {role && (
                <div className="site-header__mobile-user">
                  <span className="site-header__username text-truncate" title={user?.name}>{user?.name}</span>
                  <Button variant="secondary" size="sm" className="site-header__logout" onClick={handleLogout}>Logout</Button>
                </div>
              )}
              {bookLink}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
