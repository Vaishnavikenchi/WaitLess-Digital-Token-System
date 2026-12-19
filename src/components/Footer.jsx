import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, RotateCcw, Ticket } from 'lucide-react'
import { useQueue } from '../data/queueStore'
import './Footer.css'

/**
 * Site-wide footer for the customer website.
 * Includes a convenient "Reset demo data" control for testing mock queues.
 */
function Footer() {
  const { resetDemoData } = useQueue()
  const [justReset, setJustReset] = useState(false)
  const currentYear = new Date().getFullYear()

  function handleReset() {
    resetDemoData()
    setJustReset(true)
    window.setTimeout(() => setJustReset(false), 2500)
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand-col">
            <Link to="/" className="footer__brand">
              <span className="footer__logo-mark" aria-hidden="true">
                <Ticket size={17} strokeWidth={2.2} />
              </span>
              <span className="footer__logo-text">
                Wait<span>Less</span>
              </span>
            </Link>
            <p className="footer__tagline">
              Digital token and queue management for clinics, diagnostic
              centres, salons, hospitals and service centres.
            </p>
            <p className="footer__note">
              Frontend demo powered by local sample data. Live queue sync,
              notifications and secure auth will be enabled with Firebase.
            </p>
          </div>

          <div className="footer__col">
            <h3 className="footer__heading">Customers</h3>
            <ul className="footer__list">
              <li>
                <Link to="/explore">Explore Businesses</Link>
              </li>
              <li>
                <Link to="/track">Track Token</Link>
              </li>
              <li>
                <Link to="/my-bookings">My Bookings</Link>
              </li>
              <li>
                <Link to="/#how-it-works">How It Works</Link>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h3 className="footer__heading">Businesses</h3>
            <ul className="footer__list">
              <li>
                <Link to="/business/dashboard">Dashboard Overview</Link>
              </li>
              <li>
                <Link to="/business/queue">Queue Management</Link>
              </li>
              <li>
                <Link to="/business/walk-in">Generate Walk-in Token</Link>
              </li>
              <li>
                <Link to="/business/services">Manage Services</Link>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h3 className="footer__heading">Account &amp; Demo</h3>
            <ul className="footer__list">
              <li>
                <Link to="/login">Login</Link>
              </li>
              <li>
                <Link to="/register">Create Account</Link>
              </li>
              <li>
                <button
                  type="button"
                  className="footer__reset-btn"
                  onClick={handleReset}
                >
                  {justReset ? (
                    <>
                      <Check size={13} aria-hidden="true" />
                      <span>Demo data reset!</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw size={13} aria-hidden="true" />
                      <span>Reset demo data</span>
                    </>
                  )}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>&copy; {currentYear} WaitLess. Built for smarter waiting.</p>
          <p className="footer__meta">React + Vite Frontend Preview</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
