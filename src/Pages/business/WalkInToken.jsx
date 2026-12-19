import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Info, UserPlus } from 'lucide-react'
import { useQueue } from '../../data/queueStore'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/StatusBadge'
import TokenCard from '../../components/TokenCard'
import './Dashboard.css'

/**
 * Allows front-desk staff to issue walk-in tokens directly into the SAME
 * shared queue as online bookings for the chosen service.
 */
function WalkInToken() {
  const {
    activeBusinessId,
    getBusinessById,
    getServicesByBusiness,
    getQueueForService,
    getQueueMetricsForToken,
    createToken,
  } = useQueue()

  const business = getBusinessById(activeBusinessId)
  const activeServices = getServicesByBusiness(activeBusinessId).filter(
    (s) => s.isActive
  )

  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [form, setForm] = useState({ customerName: '', phone: '', notes: '' })
  const [errors, setErrors] = useState({})
  const [issuedToken, setIssuedToken] = useState(null)

  // Always resolve to a valid service for the currently selected business.
  const effectiveServiceId = activeServices.some(
    (s) => s.id === selectedServiceId
  )
    ? selectedServiceId
    : activeServices[0]?.id || ''
  const selectedService =
    activeServices.find((s) => s.id === effectiveServiceId) || null
  const serviceQueue = selectedService
    ? getQueueForService(activeBusinessId, selectedService.id)
    : []

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}

    if (!selectedService) {
      nextErrors.serviceId = 'Please select an active service.'
    }
    if (form.customerName.trim().length < 2) {
      nextErrors.customerName = 'Please enter the visitor name.'
    }
    const digits = form.phone.replace(/\D/g, '')
    if (form.phone.trim() && (digits.length < 10 || digits.length > 13)) {
      nextErrors.phone = 'Enter a valid 10-digit phone number or leave blank.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const created = createToken({
      businessId: activeBusinessId,
      serviceId: selectedService.id,
      customerName: form.customerName,
      phone: form.phone,
      notes: form.notes,
      bookingType: 'walk-in',
    })

    setIssuedToken(created)
    setForm({ customerName: '', phone: '', notes: '' })
  }

  const issuedMetrics = issuedToken ? getQueueMetricsForToken(issuedToken) : null
  const issuedService = issuedToken
    ? activeServices.find((s) => s.id === issuedToken.serviceId)
    : null

  return (
    <div className="dash-page">
      <div className="dash-header">
        <div>
          <h1>Generate Walk-in Token</h1>
          <p>
            Add physical visitors directly into the same queue as online
            bookings for <strong>{business?.name}</strong>.
          </p>
        </div>
        <Link to="/business/queue" className="btn btn--secondary">
          View Unified Queue
        </Link>
      </div>

      {activeServices.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="No active services available"
          description="Activate or create a service first before issuing walk-in tokens."
          action={
            <Link to="/business/services" className="btn btn--primary">
              Manage Services
            </Link>
          }
        />
      ) : (
        <div className="dash-grid-2">
          {/* Form */}
          <section className="dash-panel card">
            <div className="dash-panel__head">
              <div>
                <h2>Walk-in Registration</h2>
                <p>Takes only a few seconds at the reception desk.</p>
              </div>
              <StatusBadge status="walk-in" />
            </div>

            <form
              className="dash-panel__body"
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
              onSubmit={handleSubmit}
              noValidate
            >
              <div className="form-group">
                <label htmlFor="walkin-service" className="form-label">
                  Service <span className="form-required">*</span>
                </label>
                <select
                  id="walkin-service"
                  className="form-select"
                  value={effectiveServiceId}
                  onChange={(e) => {
                    setSelectedServiceId(e.target.value)
                    setIssuedToken(null)
                  }}
                >
                  {activeServices.map((svc) => {
                    const waiting = getQueueForService(
                      activeBusinessId,
                      svc.id
                    ).filter((t) => t.status === 'waiting').length
                    return (
                      <option key={svc.id} value={svc.id}>
                        {svc.name} ({svc.tokenPrefix}) — {waiting} waiting
                      </option>
                    )
                  })}
                </select>
                {errors.serviceId && (
                  <span className="form-error">{errors.serviceId}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="walkin-name" className="form-label">
                  Customer Name <span className="form-required">*</span>
                </label>
                <input
                  id="walkin-name"
                  type="text"
                  className={`form-input ${errors.customerName ? 'form-input--error' : ''}`}
                  placeholder="e.g. Rajesh Pawar"
                  value={form.customerName}
                  onChange={(e) =>
                    handleFieldChange('customerName', e.target.value)
                  }
                />
                {errors.customerName && (
                  <span className="form-error" role="alert">
                    {errors.customerName}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="walkin-phone" className="form-label">
                  Phone Number (optional)
                </label>
                <input
                  id="walkin-phone"
                  type="tel"
                  className={`form-input ${errors.phone ? 'form-input--error' : ''}`}
                  placeholder="e.g. 98220 44556"
                  value={form.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                />
                {errors.phone && (
                  <span className="form-error" role="alert">
                    {errors.phone}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="walkin-notes" className="form-label">
                  Desk Note (optional)
                </label>
                <textarea
                  id="walkin-notes"
                  className="form-textarea"
                  placeholder="e.g. Senior citizen priority request or brief visit note"
                  value={form.notes}
                  onChange={(e) => handleFieldChange('notes', e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn--accent btn--lg">
                <UserPlus size={17} aria-hidden="true" />
                <span>Generate Walk-in Token</span>
              </button>

              <p className="demo-notice">
                <Info size={14} aria-hidden="true" />
                <span>
                  Walk-in tokens are saved in the same queue list as online
                  bookings (local demo state).
                </span>
              </p>
            </form>
          </section>

          {/* Issued slip + live service queue preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {issuedToken && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className="dash-feedback" role="status">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>
                    Walk-in token <strong>{issuedToken.tokenNumber}</strong>{' '}
                    added to {issuedService?.name}!
                  </span>
                </div>
                <TokenCard
                  token={issuedToken}
                  businessName={business?.name}
                  serviceName={issuedService?.name}
                  positionAhead={issuedMetrics?.positionAhead}
                  estimatedWaitMinutes={issuedMetrics?.estimatedWaitMinutes}
                />
              </div>
            )}

            <section className="dash-panel card">
              <div className="dash-panel__head">
                <div>
                  <h2>Current Queue — {selectedService?.name}</h2>
                  <p>Online and walk-in tokens in exact serving order.</p>
                </div>
                <Link to="/business/queue" className="btn btn--ghost btn--sm">
                  <span>Manage</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
              {serviceQueue.length > 0 ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Token</th>
                        <th>Customer</th>
                        <th>Type</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {serviceQueue.map((item) => (
                        <tr key={item.id}>
                          <td className="dash-token-num">{item.tokenNumber}</td>
                          <td>{item.customerName}</td>
                          <td>
                            <StatusBadge status={item.bookingType} />
                          </td>
                          <td>
                            <StatusBadge status={item.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="dash-panel__body">
                  <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    Queue is currently empty for this service. The next walk-in
                    token will be first in line!
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  )
}

export default WalkInToken
