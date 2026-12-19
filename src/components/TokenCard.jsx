import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, Clock, Users } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { formatShortDate, formatShortTime } from './categoryIcons'
import './TokenCard.css'

/**
 * Ticket-styled card representing a single customer token.
 * Reused on Track Token, My Bookings and booking confirmation screens.
 */
function TokenCard({
  token,
  businessName,
  serviceName,
  positionAhead,
  estimatedWaitMinutes,
  showTrackLink = true,
}) {
  const isWaiting = token.status === 'waiting'

  return (
    <article className="token-card card">
      <div className="token-card__top">
        <div>
          <span className="token-card__label">Token Number</span>
          <div className="token-card__number">{token.tokenNumber}</div>
        </div>
        <div className="token-card__badges">
          <StatusBadge status={token.status} />
          <StatusBadge status={token.bookingType} />
        </div>
      </div>

      <div className="token-card__divider" aria-hidden="true" />

      <div className="token-card__details">
        <div className="token-card__info">
          <h3 className="token-card__business">{businessName || 'Business'}</h3>
          <p className="token-card__service">{serviceName || 'Service'}</p>
          <p className="token-card__meta">
            <Calendar size={13} aria-hidden="true" />
            <span>
              {formatShortDate(token.createdAt)} · {formatShortTime(token.createdAt)}
            </span>
          </p>
        </div>

        {isWaiting && positionAhead !== undefined && (
          <div className="token-card__metrics">
            <div className="token-card__metric">
              <Users size={14} aria-hidden="true" />
              <span>
                <strong>{positionAhead}</strong> ahead
              </span>
            </div>
            <div className="token-card__metric">
              <Clock size={14} aria-hidden="true" />
              <span>
                <strong>~{estimatedWaitMinutes}</strong> min wait
              </span>
            </div>
          </div>
        )}
      </div>

      {showTrackLink && (
        <div className="token-card__footer">
          <span className="token-card__customer">
            Booked for <strong>{token.customerName}</strong>
          </span>
          <Link
            to={`/track/${token.tokenNumber}`}
            className="btn btn--secondary btn--sm"
          >
            <span>Track Token</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </article>
  )
}

export default TokenCard
