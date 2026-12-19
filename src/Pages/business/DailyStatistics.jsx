import { BarChart3, CheckCircle2, Clock, Ticket, Users } from 'lucide-react'
import { useQueue } from '../../data/queueStore'
import './Dashboard.css'

function pct(part, total) {
  if (!total) return 0
  return Math.round((part / total) * 100)
}

/**
 * Lightweight daily queue statistics built with pure CSS bar charts
 * (no heavy charting dependency required).
 */
function DailyStatistics() {
  const {
    activeBusinessId,
    getBusinessById,
    getServicesByBusiness,
    getQueueForService,
    getBusinessStats,
  } = useQueue()

  const business = getBusinessById(activeBusinessId)
  const services = getServicesByBusiness(activeBusinessId)
  const stats = getBusinessStats(activeBusinessId)
  const total = stats.totalToday
  const completionRate = pct(stats.completed, total)

  const statusRows = [
    { label: 'Waiting', value: stats.waiting, color: 'amber' },
    { label: 'Serving', value: stats.serving, color: 'blue' },
    { label: 'Completed', value: stats.completed, color: 'green' },
    { label: 'Skipped', value: stats.skipped, color: 'slate' },
    { label: 'No-show', value: stats.noShow, color: 'red' },
  ]

  const channelRows = [
    { label: 'Online Bookings', value: stats.onlineCount, color: 'teal' },
    { label: 'Walk-in Desk Tokens', value: stats.walkInCount, color: 'navy' },
  ]

  return (
    <div className="dash-page">
      <div className="dash-header">
        <div>
          <h1>Daily Statistics</h1>
          <p>
            Queue volume, channel mix and completion overview for{' '}
            <strong>{business?.name}</strong>.
          </p>
        </div>
        <span className="demo-notice">Based on today&apos;s local sample data</span>
      </div>

      {/* Summary KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">Total Issued</span>
            <span className="kpi-card__icon" aria-hidden="true">
              <Ticket size={17} />
            </span>
          </div>
          <span className="kpi-card__val">{total}</span>
          <span className="kpi-card__sub">Today&apos;s combined queue</span>
        </div>

        <div className="kpi-card card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">Completion Rate</span>
            <span className="kpi-card__icon kpi-card__icon--green" aria-hidden="true">
              <CheckCircle2 size={17} />
            </span>
          </div>
          <span className="kpi-card__val">{completionRate}%</span>
          <span className="kpi-card__sub">
            {stats.completed} of {total} tokens finished
          </span>
        </div>

        <div className="kpi-card card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">Online Share</span>
            <span className="kpi-card__icon kpi-card__icon--teal" aria-hidden="true">
              <Users size={17} />
            </span>
          </div>
          <span className="kpi-card__val">{pct(stats.onlineCount, total)}%</span>
          <span className="kpi-card__sub">{stats.onlineCount} online tokens</span>
        </div>

        <div className="kpi-card card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">Walk-in Share</span>
            <span className="kpi-card__icon kpi-card__icon--amber" aria-hidden="true">
              <Clock size={17} />
            </span>
          </div>
          <span className="kpi-card__val">{pct(stats.walkInCount, total)}%</span>
          <span className="kpi-card__sub">{stats.walkInCount} walk-in tokens</span>
        </div>
      </div>

      {/* Bar charts */}
      <div className="dash-grid-2">
        <section className="dash-panel card">
          <div className="dash-panel__head">
            <div>
              <h2>Token Status Breakdown</h2>
              <p>Distribution across today&apos;s queue states.</p>
            </div>
            <BarChart3 size={18} color="#64748b" aria-hidden="true" />
          </div>
          <div className="dash-panel__body">
            <div className="stat-bars">
              {statusRows.map((row) => (
                <div key={row.label} className="stat-bar-row">
                  <div className="stat-bar-row__top">
                    <span>{row.label}</span>
                    <strong>
                      {row.value} ({pct(row.value, total)}%)
                    </strong>
                  </div>
                  <div className="stat-bar" aria-hidden="true">
                    <div
                      className={`stat-bar__fill stat-bar__fill--${row.color}`}
                      style={{ width: `${pct(row.value, total)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="dash-panel card">
          <div className="dash-panel__head">
            <div>
              <h2>Online vs Walk-in Mix</h2>
              <p>Both channels flow into the same queue per service.</p>
            </div>
          </div>
          <div className="dash-panel__body">
            <div className="stat-bars">
              {channelRows.map((row) => (
                <div key={row.label} className="stat-bar-row">
                  <div className="stat-bar-row__top">
                    <span>{row.label}</span>
                    <strong>
                      {row.value} ({pct(row.value, total)}%)
                    </strong>
                  </div>
                  <div className="stat-bar" aria-hidden="true">
                    <div
                      className={`stat-bar__fill stat-bar__fill--${row.color}`}
                      style={{ width: `${pct(row.value, total)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Per-service breakdown table */}
      <section className="dash-panel card">
        <div className="dash-panel__head">
          <div>
            <h2>Volume by Service</h2>
            <p>Token load across each service counter today.</p>
          </div>
        </div>
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Avg. Duration</th>
                <th>Total Today</th>
                <th>Online</th>
                <th>Walk-in</th>
                <th>Waiting</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              {services.map((svc) => {
                const queue = getQueueForService(activeBusinessId, svc.id)
                const svcOnline = queue.filter(
                  (t) => t.bookingType === 'online'
                ).length
                const svcWalkIn = queue.filter(
                  (t) => t.bookingType === 'walk-in'
                ).length
                const svcWaiting = queue.filter(
                  (t) => t.status === 'waiting'
                ).length
                const svcCompleted = queue.filter(
                  (t) => t.status === 'completed'
                ).length

                return (
                  <tr key={svc.id}>
                    <td style={{ fontWeight: 600 }}>{svc.name}</td>
                    <td>~{svc.durationMinutes} min</td>
                    <td className="dash-token-num">{queue.length}</td>
                    <td>{svcOnline}</td>
                    <td>{svcWalkIn}</td>
                    <td>{svcWaiting}</td>
                    <td>{svcCompleted}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default DailyStatistics
