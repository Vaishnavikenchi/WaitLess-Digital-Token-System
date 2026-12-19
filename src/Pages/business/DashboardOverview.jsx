import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Play,
  Ticket,
  UserPlus,
  Users,
} from 'lucide-react'
import { useQueue } from '../../data/queueStore'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/StatusBadge'
import { formatShortTime } from '../../components/categoryIcons'
import './Dashboard.css'

/**
 * Business Dashboard landing view: KPI summary cards, currently serving
 * control card, Call Next action, and a preview of the unified queue.
 */
function DashboardOverview() {
  const {
    activeBusinessId,
    getBusinessById,
    getServiceById,
    getTokensForBusiness,
    getBusinessStats,
    callNextToken,
    updateTokenStatus,
  } = useQueue()

  const [feedback, setFeedback] = useState('')
  const business = getBusinessById(activeBusinessId)
  const stats = getBusinessStats(activeBusinessId)
  const todayTokens = getTokensForBusiness(activeBusinessId, {
    todayOnly: true,
  })
  const servingToken = stats.currentlyServingToken
  const servingService = servingToken
    ? getServiceById(servingToken.serviceId)
    : null
  const previewQueue = todayTokens.slice(0, 8)

  function handleCallNext() {
    const called = callNextToken(activeBusinessId)
    if (called) {
      setFeedback(`Called token ${called.tokenNumber} (${called.customerName}).`)
    } else {
      setFeedback('No waiting tokens left in the queue right now.')
    }
  }

  function handleQuickStatus(token, nextStatus) {
    updateTokenStatus(token.id, nextStatus)
    setFeedback(`Marked ${token.tokenNumber} as ${nextStatus}.`)
  }

  return (
    <div className="dash-page">
      <div className="dash-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Today&apos;s queue snapshot for{' '}
            <strong>{business?.name}</strong> (online &amp; walk-in tokens
            combined).
          </p>
        </div>
        <div className="dash-header__actions">
          <Link to="/business/walk-in" className="btn btn--secondary">
            <UserPlus size={16} aria-hidden="true" />
            <span>Walk-in Token</span>
          </Link>
          <button
            type="button"
            className="btn btn--accent"
            onClick={handleCallNext}
            disabled={stats.waiting === 0}
          >
            <Play size={16} aria-hidden="true" />
            <span>Call Next Customer</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="dash-feedback" role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">Total Tokens Today</span>
            <span className="kpi-card__icon" aria-hidden="true">
              <Ticket size={17} />
            </span>
          </div>
          <span className="kpi-card__val">{stats.totalToday}</span>
          <span className="kpi-card__sub">
            {stats.onlineCount} online · {stats.walkInCount} walk-in
          </span>
        </div>

        <div className="kpi-card card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">Waiting Customers</span>
            <span className="kpi-card__icon kpi-card__icon--amber" aria-hidden="true">
              <Clock size={17} />
            </span>
          </div>
          <span className="kpi-card__val">{stats.waiting}</span>
          <span className="kpi-card__sub">In shared queue order</span>
        </div>

        <div className="kpi-card card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">Currently Serving</span>
            <span className="kpi-card__icon kpi-card__icon--teal" aria-hidden="true">
              <Users size={17} />
            </span>
          </div>
          <span className="kpi-card__val kpi-card__val--mono">
            {servingToken?.tokenNumber || '—'}
          </span>
          <span className="kpi-card__sub">
            {servingToken ? servingToken.customerName : 'No token active'}
          </span>
        </div>

        <div className="kpi-card card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">Completed Tokens</span>
            <span className="kpi-card__icon kpi-card__icon--green" aria-hidden="true">
              <CheckCircle2 size={17} />
            </span>
          </div>
          <span className="kpi-card__val">{stats.completed}</span>
          <span className="kpi-card__sub">
            {stats.skipped} skipped · {stats.noShow} no-show
          </span>
        </div>
      </div>

      {/* Currently Serving + Quick Summary */}
      <div className="dash-grid-2">
        <section className="dash-panel card">
          <div className="dash-panel__head">
            <div>
              <h2>Currently Serving</h2>
              <p>Update the active token or call the next person waiting.</p>
            </div>
            {servingToken && <StatusBadge status={servingToken.bookingType} />}
          </div>
          <div className="dash-panel__body">
            {servingToken ? (
              <div className="serving-box">
                <div className="serving-box__ticket">
                  <div>
                    <span className="serving-box__label">Active Token</span>
                    <div className="serving-box__num">
                      {servingToken.tokenNumber}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="serving-box__customer">
                      {servingToken.customerName}
                    </div>
                    <div className="serving-box__service">
                      {servingService?.name} · {formatShortTime(servingToken.createdAt)}
                    </div>
                  </div>
                </div>

                <div className="serving-box__actions">
                  <button
                    type="button"
                    className="btn btn--accent btn--sm"
                    onClick={() => handleQuickStatus(servingToken, 'completed')}
                  >
                    Mark Completed
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => handleQuickStatus(servingToken, 'skipped')}
                  >
                    Skip
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => handleQuickStatus(servingToken, 'no-show')}
                  >
                    No-show
                  </button>
                </div>
              </div>
            ) : (
              <EmptyState
                icon={Users}
                title="No customer is currently being served"
                description="Click Call Next Customer to move the earliest waiting token (online or walk-in) into service."
                action={
                  <button
                    type="button"
                    className="btn btn--accent"
                    onClick={handleCallNext}
                    disabled={stats.waiting === 0}
                  >
                    Call Next Customer
                  </button>
                }
              />
            )}
          </div>
        </section>

        <section className="dash-panel card">
          <div className="dash-panel__head">
            <div>
              <h2>Quick Actions</h2>
              <p>Common desk tasks for daily queue handling.</p>
            </div>
          </div>
          <div className="dash-panel__body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/business/queue" className="btn btn--primary btn--block">
              <span>Open Full Unified Queue</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link to="/business/walk-in" className="btn btn--secondary btn--block">
              <span>Generate Walk-in Token</span>
            </Link>
            <Link to="/business/services" className="btn btn--secondary btn--block">
              <span>Manage Services &amp; Pricing</span>
            </Link>
            <Link to="/business/statistics" className="btn btn--secondary btn--block">
              <span>View Daily Statistics</span>
            </Link>
            <div className="demo-notice" style={{ marginTop: '0.5rem' }}>
              <Info size={14} aria-hidden="true" />
              <span>
                Changes update the customer Track Token page immediately via
                local browser state.
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Unified Queue Preview Table */}
      <section className="dash-panel card">
        <div className="dash-panel__head">
          <div>
            <h2>Today&apos;s Unified Queue Preview</h2>
            <p>Online bookings and walk-in desk tokens ordered together.</p>
          </div>
          <Link to="/business/queue" className="btn btn--secondary btn--sm">
            <span>Manage All ({todayTokens.length})</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {previewQueue.length > 0 ? (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Channel</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {previewQueue.map((token) => (
                  <tr key={token.id}>
                    <td className="dash-token-num">{token.tokenNumber}</td>
                    <td>{token.customerName}</td>
                    <td>{getServiceById(token.serviceId)?.name || '—'}</td>
                    <td>
                      <StatusBadge status={token.bookingType} />
                    </td>
                    <td>{formatShortTime(token.createdAt)}</td>
                    <td>
                      <StatusBadge status={token.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="dash-panel__body">
            <EmptyState
              title="No tokens issued today yet"
              description="Generate a walk-in token or book an online token from the customer site to see it appear here."
            />
          </div>
        )}
      </section>
    </div>
  )
}

export default DashboardOverview
