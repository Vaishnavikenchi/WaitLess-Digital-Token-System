import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Eye, EyeOff, Info, Ticket } from 'lucide-react'
import './AuthPages.css'

/**
 * Frontend-only Registration screen preview.
 * Validates inputs visually but does NOT create real accounts yet.
 * Firebase Authentication & Firestore user profiles will be connected later.
 */
function Register() {
  const [role, setRole] = useState('customer')
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    businessName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [submittedPreview, setSubmittedPreview] = useState(false)

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSubmittedPreview(false)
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

    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.'
    }
    if (role === 'business' && form.businessName.trim().length < 2) {
      nextErrors.businessName = 'Please enter your business name.'
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    const digits = form.phone.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 13) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.'
    }
    if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      setSubmittedPreview(true)
    }
  }

  return (
    <section className="auth-page">
      <div className="container">
        <div className="auth-shell card">
          <aside className="auth-aside">
            <div>
              <Link to="/" className="auth-aside__brand">
                <span className="auth-aside__mark" aria-hidden="true">
                  <Ticket size={17} strokeWidth={2.2} />
                </span>
                <span className="auth-aside__name">
                  Wait<span>Less</span>
                </span>
              </Link>

              <div className="auth-aside__content" style={{ marginTop: '2rem' }}>
                <h2>Create your WaitLess account</h2>
                <p>
                  {role === 'customer'
                    ? 'Book tokens in seconds and keep all your active and past visits organized.'
                    : 'Set up digital queues for your clinic, salon, lab or service centre without extra hardware.'}
                </p>
                <ul className="auth-aside__list">
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Zero clutter, quick token booking</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>One queue for online and walk-in guests</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Ready for future Firebase Auth integration</span>
                  </li>
                </ul>
              </div>
            </div>

            <p className="auth-aside__note">
              Frontend UI preview only. No account or personal data is saved to
              any server right now.
            </p>
          </aside>

          <div className="auth-panel">
            <div className="auth-panel__head">
              <h1>Get started with WaitLess</h1>
              <p>Select your role and preview the registration experience.</p>
            </div>

            <div className="auth-role-tabs" role="tablist" aria-label="Account type">
              <button
                type="button"
                role="tab"
                aria-selected={role === 'customer'}
                className={`auth-role-tab ${role === 'customer' ? 'auth-role-tab--active' : ''}`}
                onClick={() => {
                  setRole('customer')
                  setSubmittedPreview(false)
                }}
              >
                Customer
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'business'}
                className={`auth-role-tab ${role === 'business' ? 'auth-role-tab--active' : ''}`}
                onClick={() => {
                  setRole('business')
                  setSubmittedPreview(false)
                }}
              >
                Business Owner
              </button>
            </div>

            {submittedPreview && (
              <div className="auth-preview-alert" role="status">
                <Info size={16} aria-hidden="true" />
                <div>
                  <strong>Frontend preview only:</strong> Your form inputs are
                  valid, but account creation is disabled until Firebase
                  Authentication is integrated. No data was stored.
                </div>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="reg-name" className="form-label">
                  Full Name <span className="form-required">*</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
                  placeholder="e.g. Sneha Nair"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                />
                {errors.fullName && (
                  <span className="form-error" role="alert">
                    {errors.fullName}
                  </span>
                )}
              </div>

              {role === 'business' && (
                <div className="form-group">
                  <label htmlFor="reg-business" className="form-label">
                    Business Name <span className="form-required">*</span>
                  </label>
                  <input
                    id="reg-business"
                    type="text"
                    className={`form-input ${errors.businessName ? 'form-input--error' : ''}`}
                    placeholder="e.g. Sunrise Care Clinic"
                    value={form.businessName}
                    onChange={(e) =>
                      handleChange('businessName', e.target.value)
                    }
                  />
                  {errors.businessName && (
                    <span className="form-error" role="alert">
                      {errors.businessName}
                    </span>
                  )}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="reg-email" className="form-label">
                  Email Address <span className="form-required">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                {errors.email && (
                  <span className="form-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reg-phone" className="form-label">
                  Mobile Number <span className="form-required">*</span>
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  className={`form-input ${errors.phone ? 'form-input--error' : ''}`}
                  placeholder="e.g. 98220 12345"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
                {errors.phone && (
                  <span className="form-error" role="alert">
                    {errors.phone}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  Password <span className="form-required">*</span>
                </label>
                <div className="auth-password-wrap">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && (
                  <span className="form-error" role="alert">
                    {errors.password}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reg-confirm" className="form-label">
                  Confirm Password <span className="form-required">*</span>
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${errors.confirmPassword ? 'form-input--error' : ''}`}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={(e) =>
                    handleChange('confirmPassword', e.target.value)
                  }
                />
                {errors.confirmPassword && (
                  <span className="form-error" role="alert">
                    {errors.confirmPassword}
                  </span>
                )}
              </div>

              <button type="submit" className="btn btn--accent btn--lg btn--block">
                Create {role === 'business' ? 'Business' : 'Customer'} Account
              </button>
            </form>

            <p className="auth-switch">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Register
