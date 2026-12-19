import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart3,
  Building2,
  LayoutDashboard,
  ListOrdered,
  Menu,
  Settings2,
  Ticket,
  UserPlus,
  X,
} from 'lucide-react'
import { useQueue } from '../data/queueStore'
import StatusBadge from '../components/StatusBadge'
import './AdminLayout.css'

const sidebarLinks = [
  { to: '/business/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/business/queue', label: 'Queue Management', icon: ListOrdered },
  { to: '/business/walk-in', label: 'Walk-in Token', icon: UserPlus },
  { to: '/business/services', label: 'Manage Services', icon: Settings2 },
  { to: '/business/statistics', label: 'Daily Statistics', icon: BarChart3 },
  { to: '/business/profile', label: 'Business Profile', icon: Building2 },
]

/**
 * Separate layout shell for the Business Dashboard.
 * Features a deep navy sidebar, mobile slide-over drawer, and a top bar
 * with a demo business switcher so reviewers can inspect any sample business.
 */
function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const {
    businesses,
    activeBusinessId,
    setActiveBusinessId,
    getBusinessById,
  } = useQueue()

  const activeBusiness = getBusinessById(activeBusinessId) || businesses[0]

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  function closeSidebar() {
    setSidebarOpen(false)
  }

  return (
    <div className="admin-shell">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="admin-backdrop"
          aria-hidden="true"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${sidebarOpen ? 'admin-sidebar--open' : ''}`}
      >
        <div className="admin-sidebar__top">
          <Link to="/business/dashboard" className="admin-brand" onClick={closeSidebar}>
            <span className="admin-brand__mark" aria-hidden="true">
              <Ticket size={17} strokeWidth={2.2} />
            </span>
            <div>
              <span className="admin-brand__name">
                Wait<span>Less</span>
              </span>
              <span className="admin-brand__sub">Business Console</span>
            </div>
          </Link>

          <button
            type="button"
            className="admin-sidebar__close"
            aria-label="Close sidebar"
            onClick={closeSidebar}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Business dashboard">
          <span className="admin-nav__label">Workspace</span>
          <ul className="admin-nav__list">
            {sidebarLinks.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `admin-nav__link ${isActive ? 'admin-nav__link--active' : ''}`
                    }
                  >
                    <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="admin-sidebar__footer">
          <Link to="/" className="admin-exit-link" onClick={closeSidebar}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Customer Site</span>
          </Link>
        </div>
      </aside>

      {/* Main area */}
      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-menu-btn"
              aria-label="Open dashboard menu"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>

            <div className="admin-biz-switcher">
              <label htmlFor="active-business-select" className="sr-only">
                Switch active demo business
              </label>
              <select
                id="active-business-select"
                className="admin-biz-select"
                value={activeBusiness?.id || ''}
                onChange={(e) => setActiveBusinessId(e.target.value)}
              >
                {businesses.map((biz) => (
                  <option key={biz.id} value={biz.id}>
                    {biz.name} ({biz.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-topbar__right">
            {activeBusiness && (
              <StatusBadge
                status={activeBusiness.acceptingTokens ? 'open' : 'paused'}
                label={
                  activeBusiness.acceptingTokens ? 'Tokens Open' : 'Paused'
                }
              />
            )}
            <span className="admin-demo-pill">Demo Mode</span>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
