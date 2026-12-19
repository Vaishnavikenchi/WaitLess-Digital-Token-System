import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Building2, Menu, Ticket, X } from 'lucide-react'
import './Navbar.css'

const navLinks = [
  { label: 'Home', to: '/', end: true },
  { label: 'Explore Businesses', to: '/explore' },
  { label: 'Track Token', to: '/track' },
  { label: 'My Bookings', to: '/my-bookings' },
]

/**
 * Primary top navigation for the customer-facing website.
 * Includes a responsive slide-down drawer for tablet and mobile screens.
 */
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  // Close mobile menu when Escape is pressed.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleHowItWorksClick(event) {
    event.preventDefault()
    closeMenu()

    if (location.pathname === '/') {
      const target = document.getElementById('how-it-works')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }

    navigate('/#how-it-works')
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={closeMenu}>
          <span className="navbar__logo-mark" aria-hidden="true">
            <Ticket size={18} strokeWidth={2.2} />
          </span>
          <span className="navbar__logo-text">
            Wait<span>Less</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="navbar__nav" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/explore"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            Explore Businesses
          </NavLink>
          <a
            href="/#how-it-works"
            className="navbar__link"
            onClick={handleHowItWorksClick}
          >
            How It Works
          </a>
          <NavLink
            to="/track"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            Track Token
          </NavLink>
          <NavLink
            to="/my-bookings"
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            My Bookings
          </NavLink>
        </nav>

        <div className="navbar__actions">
          <Link to="/login" className="btn btn--ghost navbar__login">
            Login
          </Link>
          <Link to="/business/dashboard" className="btn btn--primary btn--sm">
            <Building2 size={15} aria-hidden="true" />
            <span>For Business</span>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          className="navbar__mobile"
          aria-label="Mobile navigation"
        >
          <div className="container navbar__mobile-inner">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <a
              href="/#how-it-works"
              className="navbar__mobile-link"
              onClick={handleHowItWorksClick}
            >
              How It Works
            </a>
            <div className="navbar__mobile-divider" />
            <div className="navbar__mobile-actions">
              <Link
                to="/login"
                className="btn btn--secondary btn--block"
                onClick={closeMenu}
              >
                Login
              </Link>
              <Link
                to="/business/dashboard"
                className="btn btn--primary btn--block"
                onClick={closeMenu}
              >
                <Building2 size={16} aria-hidden="true" />
                <span>Business Dashboard</span>
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}

export default Navbar
