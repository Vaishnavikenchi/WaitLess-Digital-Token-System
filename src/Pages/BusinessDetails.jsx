import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Info,
  Mail,
  MapPin,
  Phone,
  Star,
  Store,
  Users,
} from 'lucide-react'
import { useQueue } from '../data/queueStore'
import CategoryIcon from '../components/CategoryIcon'
import EmptyState from '../components/EmptyState'
import ServiceCard from '../components/ServiceCard'
import StatusBadge from '../components/StatusBadge'
import './BusinessDetails.css'

/**
 * Shows full business information, operating hours, current queue summary
 * and the list of services with per-service waiting counts.
 */
function BusinessDetails() {
  const { businessId } = useParams()
  const {
    getBusinessById,
    getServicesByBusiness,
    getBusinessStats,
    getQueueForService,
  } = useQueue()

  const business = getBusinessById(businessId)

  if (!business) {
    return (
      <section className="section">
        <div className="container container--narrow">
          <EmptyState
            icon={Store}
            title="Business not found"
            description="We could not find a business matching that link. It may have been removed or the URL may be incorrect."
            action={
              <Link to="/explore" className="btn btn--primary">
                Browse All Businesses
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  const services = getServicesByBusiness(business.id).filter((s) => s.isActive)
  const stats = getBusinessStats(business.id)

  return (
    <div className="biz-details">
      {/* Top breadcrumb + header */}
      <section className="biz-details__header">
        <div className="container">
          <Link to="/explore" className="back-link">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Explore Businesses</span>
          </Link>

          <div className="biz-details__hero">
            <div className="biz-details__main">
              <div className="biz-details__identity">
                <div
                  className={`biz-details__icon biz-details__icon--${business.accentTone || 'teal'}`}
                  aria-hidden="true"
                >
                  <CategoryIcon category={business.category} size={30} />
                </div>
                <div>
                  <div className="biz-details__badges">
                    <span className="biz-details__category">
                      {business.category}
                    </span>
                    <StatusBadge
                      status={business.acceptingTokens ? 'open' : 'paused'}
                      label={
                        business.acceptingTokens
                          ? 'Tokens Open'
                          : 'Tokens Paused'
                      }
                    />
                  </div>
                  <h1 className="biz-details__title">{business.name}</h1>
                  <div className="biz-details__rating">
                    <Star size={15} fill="currentColor" aria-hidden="true" />
                    <strong>{business.rating}</strong>
                    <span>({business.reviewCount} reviews · sample data)</span>
                  </div>
                </div>
              </div>

              <p className="biz-details__desc">{business.description}</p>

              <div className="biz-details__info-grid">
                <div className="biz-details__info-item">
                  <MapPin size={17} aria-hidden="true" />
                  <div>
                    <strong>Address</strong>
                    <span>{business.address}</span>
                  </div>
                </div>
                <div className="biz-details__info-item">
                  <Clock size={17} aria-hidden="true" />
                  <div>
                    <strong>Operating Hours</strong>
                    <span>{business.openingHours}</span>
                    <span>{business.weekendHours}</span>
                  </div>
                </div>
                <div className="biz-details__info-item">
                  <Phone size={17} aria-hidden="true" />
                  <div>
                    <strong>Phone</strong>
                    <span>{business.phone}</span>
                  </div>
                </div>
                <div className="biz-details__info-item">
                  <Mail size={17} aria-hidden="true" />
                  <div>
                    <strong>Email</strong>
                    <span>{business.email}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right-hand queue snapshot card */}
            <aside className="queue-snapshot card">
              <div className="queue-snapshot__head">
                <h2>Current Queue Snapshot</h2>
                <p>Based on today&apos;s sample queue entries.</p>
              </div>

              <div className="queue-snapshot__stats">
                <div className="queue-snapshot__stat">
                  <span className="queue-snapshot__stat-val">
                    {stats.waiting}
                  </span>
                  <span className="queue-snapshot__stat-label">Waiting</span>
                </div>
                <div className="queue-snapshot__stat">
                  <span className="queue-snapshot__stat-val queue-snapshot__stat-val--accent">
                    {stats.currentlyServingToken?.tokenNumber || '—'}
                  </span>
                  <span className="queue-snapshot__stat-label">
                    Now Serving
                  </span>
                </div>
                <div className="queue-snapshot__stat">
                  <span className="queue-snapshot__stat-val">
                    {stats.completed}
                  </span>
                  <span className="queue-snapshot__stat-label">Completed</span>
                </div>
              </div>

              <div className="queue-snapshot__mix">
                <Users size={15} aria-hidden="true" />
                <span>
                  {stats.onlineCount} online · {stats.walkInCount} walk-in
                  tokens today (shared queue)
                </span>
              </div>

              {business.acceptingTokens ? (
                <Link
                  to={`/book/${business.id}`}
                  className="btn btn--accent btn--lg btn--block"
                >
                  <span>Book Token</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn--secondary btn--lg btn--block"
                    disabled
                  >
                    Token Booking Paused
                  </button>
                  <p className="queue-snapshot__paused">
                    This business is not accepting new online tokens right now.
                  </p>
                </>
              )}

              <p className="queue-snapshot__note">
                <Info size={14} aria-hidden="true" />
                <span>
                  Frontend demo only. Real-time updates will connect via
                  Firebase later.
                </span>
              </p>
            </aside>
          </div>
        </div>
      </section>

      {/* Services list */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Available Services</span>
            <h2>Choose a service to book</h2>
            <p className="section-subtitle">
              Estimated wait time is calculated from active waiting tokens
              multiplied by the service duration.
            </p>
          </div>

          {services.length > 0 ? (
            <div className="biz-details__services">
              {services.map((service) => {
                const queue = getQueueForService(business.id, service.id)
                const waitingCount = queue.filter(
                  (t) => t.status === 'waiting'
                ).length

                return (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    waitingCount={waitingCount}
                    acceptingTokens={business.acceptingTokens}
                    bookTo={`/book/${business.id}?service=${service.id}`}
                  />
                )
              })}
            </div>
          ) : (
            <EmptyState
              title="No active services listed"
              description="This business currently has no active services available for token booking."
            />
          )}
        </div>
      </section>
    </div>
  )
}

export default BusinessDetails
