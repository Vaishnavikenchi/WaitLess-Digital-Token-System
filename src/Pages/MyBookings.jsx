import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Info, Plus, Ticket } from 'lucide-react'
import { useQueue } from '../data/queueStore'
import EmptyState from '../components/EmptyState'
import TokenCard from '../components/TokenCard'
import './MyBookings.css'

const TABS = [
  { id: 'all', label: 'All Bookings' },
  { id: 'active', label: 'Active' },
  { id: 'past', label: 'Past' },
]

/**
 * Displays the customer's active and previous digital token bookings.
 * Includes any newly booked online tokens stored in localStorage demo state.
 */
function MyBookings() {
  const [activeTab, setActiveTab] = useState('all')
  const {
    bookings,
    getBusinessById,
    getServiceById,
    getQueueMetricsForToken,
  } = useQueue()

  const userBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.isUserBooking)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [bookings]
  )

  const activeBookings = useMemo(
    () =>
      userBookings.filter(
        (b) => b.status === 'waiting' || b.status === 'serving'
      ),
    [userBookings]
  )

  const pastBookings = useMemo(
    () =>
      userBookings.filter(
        (b) =>
          b.status === 'completed' ||
          b.status === 'skipped' ||
          b.status === 'no-show'
      ),
    [userBookings]
  )

  const displayedBookings =
    activeTab === 'active'
      ? activeBookings
      : activeTab === 'past'
        ? pastBookings
        : userBookings

  const tabCounts = {
    all: userBookings.length,
    active: activeBookings.length,
    past: pastBookings.length,
  }

  return (
    <div className="my-bookings-page">
      <section className="page-header">
        <div className="container">
          <div className="my-bookings__header-row">
            <div>
              <span className="eyebrow">My Bookings</span>
              <h1>Your digital tokens</h1>
              <p className="page-header__subtitle">
                Review active queue positions and browse your completed token
                history in one place.
              </p>
            </div>
            <Link to="/explore" className="btn btn--accent">
              <Plus size={16} aria-hidden="true" />
              <span>Book New Token</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="bookings-toolbar">
            <div className="bookings-tabs" role="tablist" aria-label="Filter bookings">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`bookings-tab ${activeTab === tab.id ? 'bookings-tab--active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span>{tab.label}</span>
                  <span className="bookings-tab__count">{tabCounts[tab.id]}</span>
                </button>
              ))}
            </div>

            <span className="demo-notice">
              <Info size={14} aria-hidden="true" />
              <span>Sample + browser-saved bookings (sign-in via Firebase later)</span>
            </span>
          </div>

          {displayedBookings.length > 0 ? (
            <div className="bookings-grid">
              {displayedBookings.map((token) => {
                const business = getBusinessById(token.businessId)
                const service = getServiceById(token.serviceId)
                const metrics = getQueueMetricsForToken(token)

                return (
                  <TokenCard
                    key={token.id}
                    token={token}
                    businessName={business?.name}
                    serviceName={service?.name}
                    positionAhead={metrics.positionAhead}
                    estimatedWaitMinutes={metrics.estimatedWaitMinutes}
                  />
                )
              })}
            </div>
          ) : (
            <EmptyState
              icon={Ticket}
              title={
                activeTab === 'active'
                  ? 'No active tokens right now'
                  : 'No bookings found in this view'
              }
              description="Book a digital token at any participating business to track your queue position here."
              action={
                <Link to="/explore" className="btn btn--primary">
                  Explore Businesses
                </Link>
              }
            />
          )}
        </div>
      </section>
    </div>
  )
}

export default MyBookings
