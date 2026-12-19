import { useState } from 'react'
import { CheckCircle2, Edit3, PauseCircle, PlayCircle, Plus } from 'lucide-react'
import { useQueue } from '../../data/queueStore'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/StatusBadge'
import { formatCurrency } from '../../components/categoryIcons'
import './Dashboard.css'

const EMPTY_FORM = {
  name: '',
  tokenPrefix: '',
  durationMinutes: '15',
  price: '300',
  description: '',
}

/**
 * Create, edit, pause or re-activate services offered by the active business.
 * Changes persist in localStorage and immediately reflect on customer pages.
 */
function ManageServices() {
  const {
    activeBusinessId,
    getBusinessById,
    getServicesByBusiness,
    getQueueForService,
    addService,
    updateService,
    toggleServiceActive,
  } = useQueue()

  const business = getBusinessById(activeBusinessId)
  const services = getServicesByBusiness(activeBusinessId)

  const [editingId, setEditingId] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState('')

  function openNewForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setErrors({})
    setFormOpen(true)
    setFeedback('')
  }

  function openEditForm(service) {
    setEditingId(service.id)
    setForm({
      name: service.name,
      tokenPrefix: service.tokenPrefix,
      durationMinutes: String(service.durationMinutes),
      price: String(service.price),
      description: service.description,
    })
    setErrors({})
    setFormOpen(true)
    setFeedback('')
  }

  function handleChange(field, value) {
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

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter a service name.'
    }
    const prefix = form.tokenPrefix.trim().toUpperCase()
    if (!/^[A-Z]{2,3}$/.test(prefix)) {
      nextErrors.tokenPrefix = 'Use 2–3 letters (e.g. GC, BL, EX).'
    }
    if (Number(form.durationMinutes) < 5 || Number(form.durationMinutes) > 180) {
      nextErrors.durationMinutes = 'Enter a duration between 5 and 180 minutes.'
    }
    if (Number(form.price) < 0) {
      nextErrors.price = 'Price cannot be negative.'
    }
    if (form.description.trim().length < 5) {
      nextErrors.description = 'Add a short service description.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (editingId) {
      updateService(editingId, {
        name: form.name.trim(),
        tokenPrefix: prefix,
        durationMinutes: Number(form.durationMinutes),
        price: Number(form.price),
        description: form.description.trim(),
      })
      setFeedback(`Updated service "${form.name.trim()}".`)
    } else {
      addService({
        businessId: activeBusinessId,
        name: form.name,
        tokenPrefix: prefix,
        durationMinutes: Number(form.durationMinutes),
        price: Number(form.price),
        description: form.description,
      })
      setFeedback(`Added new service "${form.name.trim()}".`)
    }

    setFormOpen(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  function handleToggle(service) {
    toggleServiceActive(service.id)
    setFeedback(
      `${service.name} is now ${service.isActive ? 'paused' : 'active'}.`
    )
  }

  return (
    <div className="dash-page">
      <div className="dash-header">
        <div>
          <h1>Manage Services</h1>
          <p>
            Configure services, token prefixes, durations and fees for{' '}
            <strong>{business?.name}</strong>.
          </p>
        </div>
        <button type="button" className="btn btn--accent" onClick={openNewForm}>
          <Plus size={16} aria-hidden="true" />
          <span>Add Service</span>
        </button>
      </div>

      {feedback && (
        <div className="dash-feedback" role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {formOpen && (
        <section className="dash-panel card">
          <div className="dash-panel__head">
            <div>
              <h2>{editingId ? 'Edit Service' : 'Add New Service'}</h2>
              <p>Changes update immediately on the customer booking page.</p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </button>
          </div>

          <form
            className="dash-panel__body"
            onSubmit={handleSubmit}
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
              }}
            >
              <div className="form-group">
                <label htmlFor="svc-name" className="form-label">
                  Service Name <span className="form-required">*</span>
                </label>
                <input
                  id="svc-name"
                  type="text"
                  className={`form-input ${errors.name ? 'form-input--error' : ''}`}
                  placeholder="e.g. Eye Check-Up"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="svc-prefix" className="form-label">
                  Token Prefix <span className="form-required">*</span>
                </label>
                <input
                  id="svc-prefix"
                  type="text"
                  maxLength={3}
                  className={`form-input ${errors.tokenPrefix ? 'form-input--error' : ''}`}
                  placeholder="e.g. EC"
                  value={form.tokenPrefix}
                  onChange={(e) =>
                    handleChange('tokenPrefix', e.target.value.toUpperCase())
                  }
                />
                {errors.tokenPrefix && (
                  <span className="form-error">{errors.tokenPrefix}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="svc-duration" className="form-label">
                  Est. Duration (min) <span className="form-required">*</span>
                </label>
                <input
                  id="svc-duration"
                  type="number"
                  min={5}
                  max={180}
                  className={`form-input ${errors.durationMinutes ? 'form-input--error' : ''}`}
                  value={form.durationMinutes}
                  onChange={(e) =>
                    handleChange('durationMinutes', e.target.value)
                  }
                />
                {errors.durationMinutes && (
                  <span className="form-error">{errors.durationMinutes}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="svc-price" className="form-label">
                  Fee (₹) <span className="form-required">*</span>
                </label>
                <input
                  id="svc-price"
                  type="number"
                  min={0}
                  className={`form-input ${errors.price ? 'form-input--error' : ''}`}
                  value={form.price}
                  onChange={(e) => handleChange('price', e.target.value)}
                />
                {errors.price && (
                  <span className="form-error">{errors.price}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="svc-desc" className="form-label">
                Description <span className="form-required">*</span>
              </label>
              <textarea
                id="svc-desc"
                className={`form-textarea ${errors.description ? 'form-textarea--error' : ''}`}
                placeholder="Briefly describe what this service covers..."
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
              />
              {errors.description && (
                <span className="form-error">{errors.description}</span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn--primary">
                {editingId ? 'Save Changes' : 'Create Service'}
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="dash-panel card">
        <div className="dash-panel__head">
          <div>
            <h2>Configured Services ({services.length})</h2>
            <p>Paused services are hidden from new online token bookings.</p>
          </div>
        </div>

        {services.length > 0 ? (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Prefix</th>
                  <th>Service</th>
                  <th>Duration</th>
                  <th>Fee</th>
                  <th>Waiting</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => {
                  const waiting = getQueueForService(
                    activeBusinessId,
                    service.id
                  ).filter((t) => t.status === 'waiting').length

                  return (
                    <tr key={service.id}>
                      <td className="dash-token-num">{service.tokenPrefix}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{service.name}</div>
                        <div
                          style={{
                            fontSize: '0.75rem',
                            color: '#64748b',
                            maxWidth: '34ch',
                          }}
                        >
                          {service.description}
                        </div>
                      </td>
                      <td>~{service.durationMinutes} min</td>
                      <td style={{ fontWeight: 600 }}>
                        {formatCurrency(service.price)}
                      </td>
                      <td>{waiting}</td>
                      <td>
                        <StatusBadge
                          status={service.isActive ? 'active' : 'inactive'}
                        />
                      </td>
                      <td>
                        <div className="dash-row-actions">
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            onClick={() => openEditForm(service)}
                          >
                            <Edit3 size={13} aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => handleToggle(service)}
                          >
                            {service.isActive ? (
                              <>
                                <PauseCircle size={13} aria-hidden="true" />
                                <span>Pause</span>
                              </>
                            ) : (
                              <>
                                <PlayCircle size={13} aria-hidden="true" />
                                <span>Activate</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="dash-panel__body">
            <EmptyState
              title="No services configured yet"
              description="Click Add Service above to define the services customers can book."
            />
          </div>
        )}
      </section>
    </div>
  )
}

export default ManageServices
