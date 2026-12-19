import { Link } from 'react-router-dom'
import { Check, Clock, Users } from 'lucide-react'
import { formatCurrency } from './categoryIcons'
import './ServiceCard.css'

/**
 * Displays a single service offered by a business.
 * Supports two modes:
 * 1. Action link mode (Business Details page): renders a "Book Token" link.
 * 2. Selection mode (Booking page): pass `isSelected` and `onSelect`.
 */
function ServiceCard({
  service,
  waitingCount = 0,
  acceptingTokens = true,
  isSelected = false,
  onSelect,
  bookTo,
}) {
  const estimatedWait = waitingCount * (service.durationMinutes || 15)
  const isSelectable = typeof onSelect === 'function'

  return (
    <div
      className={`service-card card ${isSelected ? 'service-card--selected' : ''}`}
      onClick={isSelectable && service.isActive ? () => onSelect(service) : undefined}
      role={isSelectable ? 'button' : undefined}
      tabIndex={isSelectable && service.isActive ? 0 : undefined}
      onKeyDown={
        isSelectable && service.isActive
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelect(service)
              }
            }
          : undefined
      }
      aria-pressed={isSelectable ? isSelected : undefined}
    >
      <div className="service-card__main">
        <div className="service-card__header">
          <span className="service-card__prefix">{service.tokenPrefix}</span>
          <h3 className="service-card__title">{service.name}</h3>
          {isSelected && (
            <span className="service-card__check" aria-hidden="true">
              <Check size={14} strokeWidth={2.5} />
            </span>
          )}
        </div>

        <p className="service-card__desc">{service.description}</p>

        <div className="service-card__meta">
          <span className="service-card__meta-item">
            <Clock size={14} aria-hidden="true" />
            <span>~{service.durationMinutes} min</span>
          </span>
          <span className="service-card__meta-item">
            <Users size={14} aria-hidden="true" />
            <span>
              {waitingCount} waiting
              {waitingCount > 0 ? ` (~${estimatedWait} min est.)` : ''}
            </span>
          </span>
        </div>
      </div>

      <div className="service-card__side">
        <span className="service-card__price">{formatCurrency(service.price)}</span>
        {bookTo &&
          (acceptingTokens && service.isActive ? (
            <Link to={bookTo} className="btn btn--primary btn--sm">
              Book Token
            </Link>
          ) : (
            <button type="button" className="btn btn--secondary btn--sm" disabled>
              Unavailable
            </button>
          ))}
      </div>
    </div>
  )
}

export default ServiceCard
