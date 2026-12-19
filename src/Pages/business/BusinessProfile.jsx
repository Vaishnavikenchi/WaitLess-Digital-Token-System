import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ExternalLink } from 'lucide-react'
import { BUSINESS_CATEGORIES } from '../../data/businesses'
import { useQueue } from '../../data/queueStore'
import './Dashboard.css'

/**
 * Editable business profile form keyed by `activeBusinessId` so switching
 * demo businesses cleanly resets local draft fields without an effect.
 */
function BusinessProfileForm({ business, onSave }) {
  const [form, setForm] = useState({
    name: business.name,
    category: business.category,
    shortDescription: business.shortDescription,
    description: business.description,
    address: business.address,
    area: business.area,
    city: business.city,
    phone: business.phone,
    email: business.email,
    openingHours: business.openingHours,
    weekendHours: business.weekendHours,
    acceptingTokens: business.acceptingTokens,
  })
  const [saved, setSaved] = useState(false)

  function handleChange(field, value) {
    setSaved(false)
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSave(form)
    setSaved(true)
  }

  return (
    <form
      className="dash-panel__body"
      onSubmit={handleSubmit}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
    >
      {saved && (
        <div className="dash-feedback" role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>
            Business profile saved to demo state. Customer pages now show your
            updated details!
          </span>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="form-group">
          <label htmlFor="prof-name" className="form-label">
            Business Name
          </label>
          <input
            id="prof-name"
            type="text"
            className="form-input"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="prof-category" className="form-label">
            Category
          </label>
          <select
            id="prof-category"
            className="form-select"
            value={form.category}
            onChange={(e) => handleChange('category', e.target.value)}
          >
            {BUSINESS_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="prof-phone" className="form-label">
            Phone Number
          </label>
          <input
            id="prof-phone"
            type="text"
            className="form-input"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="prof-email" className="form-label">
            Email Address
          </label>
          <input
            id="prof-email"
            type="email"
            className="form-input"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="prof-area" className="form-label">
            Area / Locality
          </label>
          <input
            id="prof-area"
            type="text"
            className="form-input"
            value={form.area}
            onChange={(e) => handleChange('area', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="prof-city" className="form-label">
            City
          </label>
          <input
            id="prof-city"
            type="text"
            className="form-input"
            value={form.city}
            onChange={(e) => handleChange('city', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="prof-hours" className="form-label">
            Weekday Hours
          </label>
          <input
            id="prof-hours"
            type="text"
            className="form-input"
            value={form.openingHours}
            onChange={(e) => handleChange('openingHours', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="prof-weekend" className="form-label">
            Weekend Hours
          </label>
          <input
            id="prof-weekend"
            type="text"
            className="form-input"
            value={form.weekendHours}
            onChange={(e) => handleChange('weekendHours', e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="prof-address" className="form-label">
          Full Address
        </label>
        <input
          id="prof-address"
          type="text"
          className="form-input"
          value={form.address}
          onChange={(e) => handleChange('address', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="prof-short" className="form-label">
          Short Summary (shown on Explore cards)
        </label>
        <input
          id="prof-short"
          type="text"
          className="form-input"
          value={form.shortDescription}
          onChange={(e) => handleChange('shortDescription', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="prof-desc" className="form-label">
          Full Description
        </label>
        <textarea
          id="prof-desc"
          className="form-textarea"
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
        />
      </div>

      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          padding: '0.9rem 1rem',
          background: '#f6f8fb',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '0.875rem',
          fontWeight: 500,
        }}
      >
        <input
          type="checkbox"
          checked={form.acceptingTokens}
          onChange={(e) => handleChange('acceptingTokens', e.target.checked)}
          style={{ width: 17, height: 17, accentColor: '#0d9488' }}
        />
        <span>
          Accepting online token bookings (turn off to temporarily pause online
          queue bookings)
        </span>
      </label>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn--primary btn--lg">
          Save Profile Changes
        </button>
      </div>
    </form>
  )
}

function BusinessProfile() {
  const { activeBusinessId, getBusinessById, updateBusiness } = useQueue()
  const business = getBusinessById(activeBusinessId)

  if (!business) return null

  return (
    <div className="dash-page">
      <div className="dash-header">
        <div>
          <h1>Business Profile</h1>
          <p>
            Update public details, operating hours and online booking
            availability.
          </p>
        </div>
        <Link
          to={`/businesses/${business.id}`}
          className="btn btn--secondary"
        >
          <span>View Public Page</span>
          <ExternalLink size={15} aria-hidden="true" />
        </Link>
      </div>

      <section className="dash-panel card">
        <div className="dash-panel__head">
          <div>
            <h2>{business.name}</h2>
            <p>Saved changes reflect immediately on the customer website.</p>
          </div>
        </div>
        <BusinessProfileForm
          key={business.id}
          business={business}
          onSave={(updates) => updateBusiness(business.id, updates)}
        />
      </section>
    </div>
  )
}

export default BusinessProfile
