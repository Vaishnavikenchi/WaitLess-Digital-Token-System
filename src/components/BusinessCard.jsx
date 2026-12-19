import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, Star, Users } from 'lucide-react'
import { useQueue } from '../data/queueStore'
import StatusBadge from './StatusBadge'
import CategoryIcon from './CategoryIcon'
import './BusinessCard.css'

/**
 * Displays a business summary card with availability, location,
 * number of services and current demo queue count.
 */
function BusinessCard({ business }) {
  const { getServicesByBusiness, getBusinessStats } = useQueue()
  const services = getServicesByBusiness(business.id).filter((s) => s.isActive)
  const stats = getBusinessStats(business.id)

  return (
    <article className="biz-card card">
      <div
        className={`biz-card__banner biz-card__banner--${business.accentTone || 'teal'}`}
      >
        <div className="biz-card__icon-box" aria-hidden="true">
          <CategoryIcon category={business.category} size={24} strokeWidth={1.9} />
        </div>
        <StatusBadge
          status={business.acceptingTokens ? 'open' : 'paused'}
          label={business.acceptingTokens ? 'Tokens Open' : 'Tokens Paused'}
        />
      </div>

      <div className="biz-card__body">
        <div className="biz-card__meta-top">
          <span className="biz-card__category">{business.category}</span>
          <span className="biz-card__rating" aria-label={`Rated ${business.rating} out of 5`}>
            <Star size={14} fill="currentColor" aria-hidden="true" />
            <span>{business.rating}</span>
            <span className="biz-card__reviews">({business.reviewCount})</span>
          </span>
        </div>

        <h3 className="biz-card__title">
          <Link to={`/businesses/${business.id}`}>{business.name}</Link>
        </h3>

        <p className="biz-card__desc">{business.shortDescription}</p>

        <div className="biz-card__facts">
          <span className="biz-card__fact">
            <MapPin size={14} aria-hidden="true" />
            <span>
              {business.area}, {business.city}
            </span>
          </span>
          <span className="biz-card__fact">
            <Users size={14} aria-hidden="true" />
            <span>
              {stats.waiting} waiting · {services.length}{' '}
              {services.length === 1 ? 'service' : 'services'}
            </span>
          </span>
        </div>
      </div>

      <div className="biz-card__footer">
        <Link
          to={`/businesses/${business.id}`}
          className="btn btn--secondary btn--sm"
        >
          View Details
        </Link>
        {business.acceptingTokens ? (
          <Link
            to={`/book/${business.id}`}
            className="btn btn--primary btn--sm"
          >
            <span>Book Token</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        ) : (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled
          >
            Unavailable
          </button>
        )}
      </div>
    </article>
  )
}

export default BusinessCard
