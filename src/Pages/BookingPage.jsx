import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Info,
  Store,
  Users,
} from 'lucide-react'
import { useQueue } from '../data/queueStore'
import EmptyState from '../components/EmptyState'
import ServiceCard from '../components/ServiceCard'
import TokenCard from '../components/TokenCard'
import { formatCurrency } from '../components/categoryIcons'
import './BookingPage.css'

const STEPS = [
  { number: 1, label: 'Service' },
  { number: 2, label: 'Details' },
  { number: 3, label: 'Review' },
  { number: 4, label: 'Confirmed' },
]

function validateDetails(form) {
  const errors = {}
  const trimmedName = form.customerName.trim()
  const digitsOnly = form.phone.replace(/\D/g, '')
  const trimmedEmail = form.email.trim()

  if (!trimmedName || trimmedName.length < 2) {
    errors.customerName = 'Please enter your full name (at least 2 characters).'
  }

  if (!digitsOnly) {
    errors.phone = 'Please enter your phone number.'
  } else if (digitsOnly.length < 10 || digitsOnly.length > 13) {
    errors.phone = 'Please enter a valid 10-digit phone number.'
  }

  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address or leave this blank.'
  }

  return errors
}

/**
 * 4-step digital token booking flow:
 * 1. Select service -> 2. Customer details -> 3. Review -> 4. Token confirmed.
 * Creates an 'online' token in the shared queue for the selected service.
 */
function BookingPage() {
  const { businessId } = useParams()
  const [searchParams] = useSearchParams()
  const preselectedServiceId = searchParams.get('service') || ''

  const {
    getBusinessById,
    getServicesByBusiness,
    getQueueForService,
    getQueueMetricsForToken,
    createToken,
  } = useQueue()

  const business = getBusinessById(businessId)
  const services = business
    ? getServicesByBusiness(business.id).filter((s) => s.isActive)
    : []

  const initialServiceId = services.some((s) => s.id === preselectedServiceId)
    ? preselectedServiceId
    : services[0]?.id || ''

  const [step, setStep] = useState(1)
  const [selectedServiceId, setSelectedServiceId] = useState(initialServiceId)
  const [serviceError, setServiceError] = useState('')
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    notes: '',
  })
  const [formErrors, setFormErrors] = useState({})
  const [createdToken, setCreatedToken] = useState(null)

  if (!business) {
    return (
      <section className="section">
        <div className="container container--narrow">
          <EmptyState
            icon={Store}
            title="Business not found"
            description="Please choose a business from the directory before booking a token."
            action={
              <Link to="/explore" className="btn btn--primary">
                Explore Businesses
              </Link>
            }
          />
        </div>
      </section>
    )
  }

  if (!business.acceptingTokens && !createdToken) {
    return (
      <section className="section">
        <div className="container container--narrow">
          <EmptyState
            icon={Store}
            title="Token booking is currently paused"
            description={`${business.name} is not accepting online tokens right now. You can still view their details or pick another business.`}
            action={
              <div className="booking-empty-actions">
                <Link
                  to={`/businesses/${business.id}`}
                  className="btn btn--secondary"
                >
                  Back to Business
                </Link>
                <Link to="/explore" className="btn btn--primary">
                  Explore Other Businesses
                </Link>
              </div>
            }
          />
        </div>
      </section>
    )
  }

  const selectedService =
    services.find((s) => s.id === selectedServiceId) || null
  const selectedQueue = selectedService
    ? getQueueForService(business.id, selectedService.id)
    : []
  const waitingCount = selectedQueue.filter((t) => t.status === 'waiting').length
  const servingCount = selectedQueue.some((t) => t.status === 'serving') ? 1 : 0
  const estimatedWait =
    (waitingCount + servingCount) * (selectedService?.durationMinutes || 15)

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  function handleNextFromService() {
    if (!selectedService) {
      setServiceError('Please select a service to continue.')
      return
    }
    setServiceError('')
    setStep(2)
  }

  function handleNextFromDetails(event) {
    event.preventDefault()
    const errors = validateDetails(form)
    setFormErrors(errors)
    if (Object.keys(errors).length === 0) {
      setStep(3)
    }
  }

  function handleConfirmBooking() {
    if (!selectedService) return
    const newToken = createToken({
      businessId: business.id,
      serviceId: selectedService.id,
      customerName: form.customerName,
      phone: form.phone,
      email: form.email,
      notes: form.notes,
      bookingType: 'online',
    })
    setCreatedToken(newToken)
    setStep(4)
  }

  const confirmationMetrics = createdToken
    ? getQueueMetricsForToken(createdToken)
    : null

  return (
    <div className="booking-page">
      <section className="page-header">
        <div className="container">
          <Link to={`/businesses/${business.id}`} className="back-link">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to {business.name}</span>
          </Link>
          <span className="eyebrow">Book Digital Token</span>
          <h1>{business.name}</h1>
          <p className="page-header__subtitle">
            Complete the quick steps below to join the shared queue for your
            preferred service.
          </p>

          {/* Stepper */}
          <ol className="stepper" aria-label="Booking progress">
            {STEPS.map((item) => {
              const isCompleted = step > item.number
              const isCurrent = step === item.number
              return (
                <li
                  key={item.number}
                  className={`stepper__item ${isCurrent ? 'stepper__item--current' : ''} ${isCompleted ? 'stepper__item--done' : ''}`}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  <span className="stepper__circle" aria-hidden="true">
                    {isCompleted ? <Check size={14} strokeWidth={2.6} /> : item.number}
                  </span>
                  <span className="stepper__label">{item.label}</span>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {step === 4 && createdToken ? (
            <div className="booking-confirmed">
              <div className="booking-confirmed__header">
                <span className="booking-confirmed__icon" aria-hidden="true">
                  <CheckCircle2 size={32} />
                </span>
                <h2>Your demo token is booked!</h2>
                <p>
                  You have joined the shared queue for{' '}
                  <strong>{selectedService?.name}</strong> at{' '}
                  <strong>{business.name}</strong>. Use your token number below
                  to check queue progress anytime.
                </p>
              </div>

              <div className="booking-confirmed__card">
                <TokenCard
                  token={createdToken}
                  businessName={business.name}
                  serviceName={selectedService?.name}
                  positionAhead={confirmationMetrics?.positionAhead}
                  estimatedWaitMinutes={
                    confirmationMetrics?.estimatedWaitMinutes
                  }
                  showTrackLink={false}
                />
              </div>

              <div className="booking-confirmed__notice demo-notice">
                <Info size={15} aria-hidden="true" />
                <span>
                  This token is stored locally in your browser for demo testing.
                  It will also appear immediately inside the Business Dashboard
                  queue.
                </span>
              </div>

              <div className="booking-confirmed__actions">
                <Link
                  to={`/track/${createdToken.tokenNumber}`}
                  className="btn btn--accent btn--lg"
                >
                  <span>Track Token {createdToken.tokenNumber}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/my-bookings" className="btn btn--secondary btn--lg">
                  View My Bookings
                </Link>
              </div>
            </div>
          ) : (
            <div className="booking-layout">
              {/* Main step panel */}
              <div className="booking-panel card">
                {step === 1 && (
                  <div className="booking-step">
                    <div className="booking-step__head">
                      <h2>1. Select a service</h2>
                      <p>
                        Choose the service you need. Both online and walk-in
                        visitors join the same queue per service.
                      </p>
                    </div>

                    <div className="booking-services">
                      {services.map((service) => {
                        const queue = getQueueForService(
                          business.id,
                          service.id
                        )
                        const svcWaiting = queue.filter(
                          (t) => t.status === 'waiting'
                        ).length
                        return (
                          <ServiceCard
                            key={service.id}
                            service={service}
                            waitingCount={svcWaiting}
                            isSelected={service.id === selectedServiceId}
                            onSelect={(svc) => {
                              setSelectedServiceId(svc.id)
                              setServiceError('')
                            }}
                          />
                        )
                      })}
                    </div>

                    {serviceError && (
                      <p className="form-error" role="alert">
                        {serviceError}
                      </p>
                    )}

                    <div className="booking-step__footer">
                      <Link
                        to={`/businesses/${business.id}`}
                        className="btn btn--secondary"
                      >
                        Cancel
                      </Link>
                      <button
                        type="button"
                        className="btn btn--primary"
                        onClick={handleNextFromService}
                      >
                        <span>Continue to Details</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <form
                    className="booking-step"
                    onSubmit={handleNextFromDetails}
                    noValidate
                  >
                    <div className="booking-step__head">
                      <h2>2. Enter your details</h2>
                      <p>
                        We use these details to label your token inside the
                        business queue.
                      </p>
                    </div>

                    <div className="booking-form-grid">
                      <div className="form-group booking-form-full">
                        <label htmlFor="customerName" className="form-label">
                          Full Name <span className="form-required">*</span>
                        </label>
                        <input
                          id="customerName"
                          type="text"
                          className={`form-input ${formErrors.customerName ? 'form-input--error' : ''}`}
                          placeholder="e.g. Aarav Kulkarni"
                          value={form.customerName}
                          onChange={(e) =>
                            handleFieldChange('customerName', e.target.value)
                          }
                        />
                        {formErrors.customerName && (
                          <span className="form-error" role="alert">
                            {formErrors.customerName}
                          </span>
                        )}
                      </div>

                      <div className="form-group">
                        <label htmlFor="phone" className="form-label">
                          Mobile Number <span className="form-required">*</span>
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          className={`form-input ${formErrors.phone ? 'form-input--error' : ''}`}
                          placeholder="e.g. 98220 12345"
                          value={form.phone}
                          onChange={(e) =>
                            handleFieldChange('phone', e.target.value)
                          }
                        />
                        {formErrors.phone ? (
                          <span className="form-error" role="alert">
                            {formErrors.phone}
                          </span>
                        ) : (
                          <span className="form-hint">
                            Demo only — no SMS will be sent.
                          </span>
                        )}
                      </div>

                      <div className="form-group">
                        <label htmlFor="email" className="form-label">
                          Email Address (optional)
                        </label>
                        <input
                          id="email"
                          type="email"
                          className={`form-input ${formErrors.email ? 'form-input--error' : ''}`}
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) =>
                            handleFieldChange('email', e.target.value)
                          }
                        />
                        {formErrors.email && (
                          <span className="form-error" role="alert">
                            {formErrors.email}
                          </span>
                        )}
                      </div>

                      <div className="form-group booking-form-full">
                        <label htmlFor="notes" className="form-label">
                          Additional Notes (optional)
                        </label>
                        <textarea
                          id="notes"
                          className="form-textarea"
                          placeholder="Any short note for the staff (e.g. follow-up report, preferred request)..."
                          value={form.notes}
                          onChange={(e) =>
                            handleFieldChange('notes', e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="booking-step__footer">
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => setStep(1)}
                      >
                        <ArrowLeft size={16} aria-hidden="true" />
                        <span>Back</span>
                      </button>
                      <button type="submit" className="btn btn--primary">
                        <span>Review Booking</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                )}

                {step === 3 && (
                  <div className="booking-step">
                    <div className="booking-step__head">
                      <h2>3. Review &amp; confirm</h2>
                      <p>
                        Double-check your booking details before generating your
                        digital token.
                      </p>
                    </div>

                    <div className="review-grid">
                      <div className="review-box">
                        <h3>Visit Information</h3>
                        <dl className="review-list">
                          <div>
                            <dt>Business</dt>
                            <dd>{business.name}</dd>
                          </div>
                          <div>
                            <dt>Location</dt>
                            <dd>{business.area}, {business.city}</dd>
                          </div>
                          <div>
                            <dt>Service</dt>
                            <dd>{selectedService?.name}</dd>
                          </div>
                          <div>
                            <dt>Estimated Duration</dt>
                            <dd>~{selectedService?.durationMinutes} minutes</dd>
                          </div>
                          <div>
                            <dt>Service Fee</dt>
                            <dd>{formatCurrency(selectedService?.price)}</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="review-box">
                        <h3>Customer Details</h3>
                        <dl className="review-list">
                          <div>
                            <dt>Name</dt>
                            <dd>{form.customerName}</dd>
                          </div>
                          <div>
                            <dt>Phone</dt>
                            <dd>{form.phone}</dd>
                          </div>
                          <div>
                            <dt>Email</dt>
                            <dd>{form.email || 'Not provided'}</dd>
                          </div>
                          <div>
                            <dt>Notes</dt>
                            <dd>{form.notes || 'None'}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="demo-notice">
                      <Info size={15} aria-hidden="true" />
                      <span>
                        Clicking confirm generates a mock token stored in your
                        browser. Real server booking and reminders will be added
                        with Firebase.
                      </span>
                    </div>

                    <div className="booking-step__footer">
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => setStep(2)}
                      >
                        <ArrowLeft size={16} aria-hidden="true" />
                        <span>Edit Details</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn--accent btn--lg"
                        onClick={handleConfirmBooking}
                      >
                        <CheckCircle2 size={17} aria-hidden="true" />
                        <span>Confirm &amp; Book Token</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky booking summary */}
              <aside className="booking-summary card">
                <h2>Booking Summary</h2>
                <div className="booking-summary__biz">
                  <strong>{business.name}</strong>
                  <span>{business.category} · {business.area}</span>
                </div>

                {selectedService ? (
                  <>
                    <div className="booking-summary__row">
                      <span>Selected Service</span>
                      <strong>{selectedService.name}</strong>
                    </div>
                    <div className="booking-summary__row">
                      <span>Service Duration</span>
                      <strong>~{selectedService.durationMinutes} min</strong>
                    </div>
                    <div className="booking-summary__row">
                      <span>Service Fee</span>
                      <strong>{formatCurrency(selectedService.price)}</strong>
                    </div>

                    <div className="booking-summary__queue">
                      <div className="booking-summary__q-item">
                        <Users size={15} aria-hidden="true" />
                        <span>
                          <strong>{waitingCount + servingCount}</strong> ahead
                          in queue
                        </span>
                      </div>
                      <div className="booking-summary__q-item">
                        <Clock size={15} aria-hidden="true" />
                        <span>
                          <strong>~{estimatedWait} min</strong> est. wait
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="booking-summary__empty">
                    Select a service to see duration, fee and estimated waiting
                    time.
                  </p>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default BookingPage
