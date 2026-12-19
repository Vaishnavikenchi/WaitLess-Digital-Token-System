import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BellRing,
  CheckCircle2,
  Clock,
  Info,
  Search,
  Ticket,
  Users,
} from 'lucide-react'
import { useQueue } from '../data/queueStore'
import { TOKEN_STATUS_META } from '../data/sampleBookings'
import EmptyState from '../components/EmptyState'
import StatusBadge from '../components/StatusBadge'
import { formatShortDate, formatShortTime } from '../components/categoryIcons'
import './TrackToken.css'

const SAMPLE_TOKENS = ['GC-105', 'GC-103', 'BL-202', 'HT-302']

function getProgressPercent(token, metrics) {
  if (!token) return 0
  if (token.status === 'completed') return 100
  if (token.status === 'serving') return 85
  if (token.status === 'skipped' || token.status === 'no-show') return 100

  const totalAheadAndSelf = Math.max(metrics.positionAhead + 1, 1)
  const completedWeight = Math.min(metrics.completedBefore, 4)
  const ratio =
    (completedWeight + 1) / (completedWeight + totalAheadAndSelf + 1)
  return Math.max(15, Math.min(78, Math.round(ratio * 100)))
}

function getStatusMessage(token, metrics) {
  if (!token) return ''
  switch (token.status) {
    case 'waiting':
      if (metrics.positionAhead === 0) {
        return 'You are next in line! Please stay close to the counter.'
      }
      if (metrics.positionAhead === 1) {
        return 'Almost your turn — only 1 person is ahead of you.'
      }
      return `There are ${metrics.positionAhead} people ahead of you in the shared queue.`
    case 'serving':
      return 'Your token is currently being served. Please proceed to the counter.'
    case 'completed':
      return 'This token has been completed. Thank you for visiting!'
    case 'skipped':
      return 'This token was skipped. Please check in with the front desk if you are present.'
    case 'no-show':
      return 'This token was marked as no-show because the customer was not present when called.'
    default:
      return TOKEN_STATUS_META[token.status]?.description || ''
  }
}

/**
 * Allows customers to look up and track a digital token by token number.
 * Reads live queue order directly from QueueContext so Business Dashboard
 * changes immediately reflect here in the same browser.
 */
function TrackToken() {
  const { tokenId } = useParams()
  const navigate = useNavigate()
  const [lookupInput, setLookupInput] = useState(tokenId || '')

  const {
    getTokenByIdOrNumber,
    getBusinessById,
    getServiceById,
    getQueueForService,
    getQueueMetricsForToken,
  } = useQueue()

  const activeToken = tokenId ? getTokenByIdOrNumber(tokenId) : null
  const business = activeToken ? getBusinessById(activeToken.businessId) : null
  const service = activeToken ? getServiceById(activeToken.serviceId) : null
  const metrics = getQueueMetricsForToken(activeToken)
  const serviceQueue =
    activeToken && business && service
      ? getQueueForService(business.id, service.id)
      : []

  const progressPercent = getProgressPercent(activeToken, metrics)
  const isWaitingOrServing =
    activeToken &&
    (activeToken.status === 'waiting' || activeToken.status === 'serving')

  function handleLookupSubmit(event) {
    event.preventDefault()
    const cleaned = lookupInput.trim().toUpperCase()
    if (!cleaned) return
    navigate(`/track/${encodeURIComponent(cleaned)}`)
  }

  function handleQuickSelect(tokenNumber) {
    setLookupInput(tokenNumber)
    navigate(`/track/${encodeURIComponent(tokenNumber)}`)
  }

  return (
    <div className="track-page">
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Track Token</span>
          <h1>Check your queue position</h1>
          <p className="page-header__subtitle">
            Enter your token number to see how many people are ahead, estimated
            waiting time and current queue status.
          </p>

          <form className="track-lookup" onSubmit={handleLookupSubmit}>
            <label htmlFor="track-token-input" className="sr-only">
              Token number
            </label>
            <div className="track-lookup__field">
              <Search size={18} aria-hidden="true" />
              <input
                id="track-token-input"
                type="text"
                className="track-lookup__input"
                placeholder="Enter token number (e.g. GC-105)"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn--accent btn--lg">
              Track Token
            </button>
          </form>

          <div className="track-samples">
            <span>Try sample tokens:</span>
            {SAMPLE_TOKENS.map((code) => (
              <button
                key={code}
                type="button"
                className={`track-sample-chip ${tokenId?.toUpperCase() === code ? 'track-sample-chip--active' : ''}`}
                onClick={() => handleQuickSelect(code)}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container container--narrow">
          {!tokenId ? (
            <EmptyState
              icon={Ticket}
              title="Enter a token number above"
              description="Use the token number shown after booking—or click one of the sample tokens above to preview how queue tracking works."
              action={
                <Link to="/explore" className="btn btn--primary">
                  Book a New Token
                </Link>
              }
            />
          ) : !activeToken ? (
            <EmptyState
              icon={Ticket}
              title={`Token "${tokenId}" not found`}
              description="Please check the spelling of your token number (for example, GC-105) or try one of the sample tokens above."
              action={
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => handleQuickSelect('GC-105')}
                >
                  View Sample Token GC-105
                </button>
              }
            />
          ) : (
            <div className="track-result">
              {/* Primary Token Card */}
              <div className="track-card card">
                <div className="track-card__head">
                  <div>
                    <span className="track-card__eyebrow">Token Number</span>
                    <div className="track-card__number">
                      {activeToken.tokenNumber}
                    </div>
                    <p className="track-card__biz">
                      <strong>{business?.name}</strong> · {service?.name}
                    </p>
                  </div>
                  <div className="track-card__badges">
                    <StatusBadge status={activeToken.status} />
                    <StatusBadge status={activeToken.bookingType} />
                  </div>
                </div>

                {/* Contextual status callout */}
                <div
                  className={`track-banner track-banner--${activeToken.status}`}
                >
                  {activeToken.status === 'serving' ? (
                    <BellRing size={18} aria-hidden="true" />
                  ) : activeToken.status === 'completed' ? (
                    <CheckCircle2 size={18} aria-hidden="true" />
                  ) : (
                    <Clock size={18} aria-hidden="true" />
                  )}
                  <span>{getStatusMessage(activeToken, metrics)}</span>
                </div>

                {/* Key metrics */}
                <div className="track-metrics">
                  <div className="track-metric">
                    <Users size={18} aria-hidden="true" />
                    <span className="track-metric__val">
                      {activeToken.status === 'waiting'
                        ? metrics.positionAhead
                        : '—'}
                    </span>
                    <span className="track-metric__label">People Ahead</span>
                  </div>
                  <div className="track-metric">
                    <Clock size={18} aria-hidden="true" />
                    <span className="track-metric__val">
                      {activeToken.status === 'waiting'
                        ? `~${metrics.estimatedWaitMinutes} min`
                        : '—'}
                    </span>
                    <span className="track-metric__label">Estimated Wait</span>
                  </div>
                  <div className="track-metric">
                    <Ticket size={18} aria-hidden="true" />
                    <span className="track-metric__val track-metric__val--accent">
                      {metrics.currentlyServing?.tokenNumber || 'None'}
                    </span>
                    <span className="track-metric__label">Now Serving</span>
                  </div>
                  <div className="track-metric">
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span className="track-metric__val">
                      {formatShortTime(activeToken.createdAt)}
                    </span>
                    <span className="track-metric__label">
                      {formatShortDate(activeToken.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="track-progress">
                  <div className="track-progress__top">
                    <span>Queue Progress</span>
                    <strong>{TOKEN_STATUS_META[activeToken.status]?.label}</strong>
                  </div>
                  <div className="track-progress__bar" aria-hidden="true">
                    <div
                      className={`track-progress__fill track-progress__fill--${activeToken.status}`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="track-progress__steps">
                    <span>Booked</span>
                    <span>Waiting</span>
                    <span>Serving</span>
                    <span>Completed</span>
                  </div>
                </div>
              </div>

              {/* Shared queue preview */}
              {serviceQueue.length > 0 && (
                <div className="track-queue card">
                  <div className="track-queue__head">
                    <h2>Shared Queue — {service?.name}</h2>
                    <p>
                      Online and walk-in tokens appear together in queue order.
                    </p>
                  </div>
                  <ul className="track-queue__list">
                    {serviceQueue.map((item) => {
                      const isCurrent = item.id === activeToken.id
                      return (
                        <li
                          key={item.id}
                          className={`track-queue__row ${isCurrent ? 'track-queue__row--current' : ''}`}
                        >
                          <div className="track-queue__left">
                            <span className="track-queue__num">
                              {item.tokenNumber}
                            </span>
                            <span className="track-queue__name">
                              {isCurrent ? 'You' : item.customerName}
                            </span>
                            <StatusBadge status={item.bookingType} />
                          </div>
                          <StatusBadge status={item.status} />
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}

              <div className="track-footer">
                <div className="demo-notice">
                  <Info size={15} aria-hidden="true" />
                  <span>
                    Status updates reflect local demo state only (try calling
                    next in the Business Dashboard). Real-time push alerts will
                    connect via Firebase later.
                  </span>
                </div>
                <div className="track-footer__actions">
                  {isWaitingOrServing && business && (
                    <Link
                      to={`/businesses/${business.id}`}
                      className="btn btn--secondary"
                    >
                      View Business Details
                    </Link>
                  )}
                  <Link to="/my-bookings" className="btn btn--primary">
                    View My Bookings
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default TrackToken
