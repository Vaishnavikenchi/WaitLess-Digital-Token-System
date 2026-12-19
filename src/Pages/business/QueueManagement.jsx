import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Play, UserPlus } from 'lucide-react'
import { useQueue } from '../../data/queueStore'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/StatusBadge'
import { formatShortTime } from '../../components/categoryIcons'
import './Dashboard.css'

/**
 * Full unified queue management table.
 * Online bookings and walk-in desk tokens always appear in ONE shared queue
 * per service so staff process visitors strictly in fair order.
 */
function QueueManagement() {
  const {
    activeBusinessId,
    getServicesByBusiness,
    getServiceById,
    getTokensForBusiness,
    callNextToken,
    updateTokenStatus,
  } = useQueue()

  const services = getServicesByBusiness(activeBusinessId)
  const allTodayTokens = getTokensForBusiness(activeBusinessId, {
    todayOnly: true,
  })

  const [serviceFilter, setServiceFilter] = useState('all')
  const [channelFilter, setChannelFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState('')

  const filteredTokens = useMemo(() => {
    const query = search.trim().toLowerCase()
    return allTodayTokens.filter((token) => {
      if (serviceFilter !== 'all' && token.serviceId !== serviceFilter) {
        return false
      }
      if (channelFilter !== 'all' && token.bookingType !== channelFilter) {
        return false
      }
      if (statusFilter !== 'all' && token.status !== statusFilter) {
        return false
      }
      if (query) {
        return (
          token.tokenNumber.toLowerCase().includes(query) ||
          token.customerName.toLowerCase().includes(query) ||
          token.phone.toLowerCase().includes(query)
        )
      }
      return true
    })
  }, [allTodayTokens, serviceFilter, channelFilter, statusFilter, search])

  const waitingInScope = allTodayTokens.filter(
    (t) =>
      t.status === 'waiting' &&
      (serviceFilter === 'all' ? true : t.serviceId === serviceFilter)
  ).length

  function handleCallNext() {
    const called = callNextToken(
      activeBusinessId,
      serviceFilter === 'all' ? null : serviceFilter
    )
    if (called) {
      setFeedback(
        `Now serving ${called.tokenNumber} — ${called.customerName} (${called.bookingType}).`
      )
    } else {
      setFeedback('No waiting customers match the selected service.')
    }
  }

  function handleStatusChange(token, nextStatus) {
    updateTokenStatus(token.id, nextStatus)
    setFeedback(`Updated ${token.tokenNumber} to "${nextStatus}".`)
  }

  return (
    <div className="dash-page">
      <div className="dash-header">
        <div>
          <h1>Unified Queue Management</h1>
          <p>
            Online and walk-in tokens share one common queue per service.
          </p>
        </div>
        <div className="dash-header__actions">
          <Link to="/business/walk-in" className="btn btn--secondary">
            <UserPlus size={16} aria-hidden="true" />
            <span>Add Walk-in</span>
          </Link>
          <button
            type="button"
            className="btn btn--accent"
            onClick={handleCallNext}
            disabled={waitingInScope === 0}
          >
            <Play size={16} aria-hidden="true" />
            <span>Call Next ({waitingInScope})</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="dash-feedback" role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      <section className="dash-panel card">
        <div className="dash-filters">
          <input
            type="search"
            className="form-input dash-filters__search"
            placeholder="Search token, name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search queue tokens"
          />

          <select
            className="form-select"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            aria-label="Filter by service"
          >
            <option value="all">All Services</option>
            {services.map((svc) => (
              <option key={svc.id} value={svc.id}>
                {svc.name}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            aria-label="Filter by booking channel"
          >
            <option value="all">Online + Walk-in</option>
            <option value="online">Online Only</option>
            <option value="walk-in">Walk-in Only</option>
          </select>

          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by token status"
          >
            <option value="all">All Statuses</option>
            <option value="waiting">Waiting</option>
            <option value="serving">Serving</option>
            <option value="completed">Completed</option>
            <option value="skipped">Skipped</option>
            <option value="no-show">No-show</option>
          </select>
        </div>

        {filteredTokens.length > 0 ? (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Channel</th>
                  <th>Booked</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTokens.map((token) => (
                  <tr key={token.id}>
                    <td className="dash-token-num">{token.tokenNumber}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{token.customerName}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {token.phone || 'Walk-in guest'}
                      </div>
                    </td>
                    <td>{getServiceById(token.serviceId)?.name || '—'}</td>
                    <td>
                      <StatusBadge status={token.bookingType} />
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {formatShortTime(token.createdAt)}
                    </td>
                    <td>
                      <StatusBadge status={token.status} />
                    </td>
                    <td>
                      <div className="dash-row-actions">
                        {token.status === 'waiting' && (
                          <>
                            <button
                              type="button"
                              className="btn btn--primary btn--sm"
                              onClick={() => handleStatusChange(token, 'serving')}
                            >
                              Serve
                            </button>
                            <button
                              type="button"
                              className="btn btn--secondary btn--sm"
                              onClick={() => handleStatusChange(token, 'skipped')}
                            >
                              Skip
                            </button>
                            <button
                              type="button"
                              className="btn btn--danger btn--sm"
                              onClick={() => handleStatusChange(token, 'no-show')}
                            >
                              No-show
                            </button>
                          </>
                        )}
                        {token.status === 'serving' && (
                          <>
                            <button
                              type="button"
                              className="btn btn--accent btn--sm"
                              onClick={() =>
                                handleStatusChange(token, 'completed')
                              }
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              className="btn btn--secondary btn--sm"
                              onClick={() => handleStatusChange(token, 'skipped')}
                            >
                              Skip
                            </button>
                            <button
                              type="button"
                              className="btn btn--danger btn--sm"
                              onClick={() => handleStatusChange(token, 'no-show')}
                            >
                              No-show
                            </button>
                          </>
                        )}
                        {(token.status === 'skipped' ||
                          token.status === 'no-show') && (
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            onClick={() => handleStatusChange(token, 'waiting')}
                          >
                            Re-queue
                          </button>
                        )}
                        {token.status === 'completed' && (
                          <Link
                            to={`/track/${token.tokenNumber}`}
                            className="btn btn--ghost btn--sm"
                          >
                            View
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="dash-panel__body">
            <EmptyState
              title="No tokens match these filters"
              description="Try changing the service, channel or status filter—or generate a new walk-in token."
            />
          </div>
        )}
      </section>
    </div>
  )
}

export default QueueManagement
