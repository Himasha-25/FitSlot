import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import './Header.css'

function NavItems({ role, onLogout, onClick }: {
  role: 'member' | 'admin' | null
  onLogout: () => void
  onClick?: () => void
}) {
  return (
    <>
      <NavLink to="/" end className={({ isActive }) => `navLink${isActive ? ' active' : ''}`} onClick={onClick}>
        Home
      </NavLink>
      <NavLink to="/classes" className={({ isActive }) => `navLink${isActive ? ' active' : ''}`} onClick={onClick}>
        Classes
      </NavLink>
      {role === 'member' && (
        <NavLink to="/my-bookings" className={({ isActive }) => `navLink${isActive ? ' active' : ''}`} onClick={onClick}>
          My Bookings
        </NavLink>
      )}
      {role === 'admin' && (
        <NavLink to="/admin/classes" className={({ isActive }) => `navLink${isActive ? ' active' : ''}`} onClick={onClick}>
          Admin
        </NavLink>
      )}
      {role ? (
        <button className="logoutBtn" onClick={onLogout}>Logout</button>
      ) : (
        <NavLink to="/login" className={({ isActive }) => `navLink${isActive ? ' active' : ''}`} onClick={onClick}>
          Login
        </NavLink>
      )}
    </>
  )
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    setMenuOpen(false)
    navigate('/login')
  }

  return (
    <header className="header">
      <div className="container inner">
        <NavLink to="/" className="logo" aria-label="FitSlot home">
          FitSlot
        </NavLink>

        {/* Desktop nav */}
        <nav className="nav" aria-label="Main navigation">
          <NavItems role={user?.role ?? null} onLogout={handleLogout} />
        </nav>

        {/* Hamburger — mobile only */}
        <button
          className="hamburger"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {/* Mobile drawer */}
      <nav
        id="mobile-menu"
        className={`drawer${menuOpen ? ' open' : ''}`}
        aria-label="Mobile navigation"
      >
        <NavItems
          role={user?.role ?? null}
          onLogout={handleLogout}
          onClick={() => setMenuOpen(false)}
        />
      </nav>
    </header>
  )
}
