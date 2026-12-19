import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Eye, EyeOff, Info, Ticket } from 'lucide-react'
import './AuthPages.css'

/**
 * Frontend-only Login screen preview.
 * Does NOT pretend to authenticate users or store credentials.
 * Firebase Authentication will be connected in the backend integration stage.
 */
function Login() {
  const [role, setRole] = useState('customer')
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })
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

    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!form.password) {
      nextErrors.password = 'Please enter your password.'
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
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
                <h2>Welcome back to calmer waiting</h2>
                <p>
                  {role === 'customer'
                    ? 'Sign in to view your token history, track active queues and manage upcoming visits.'
                    : 'Sign in to manage services, call the next customer and issue walk-in tokens in one shared queue.'}
                </p>
                <ul className="auth-aside__list">
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Unified online and walk-in queue management</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Clear token status and wait-time visibility</span>
                  </li>
                  <li>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Clean experience on mobile, tablet and desktop</span>
                  </li>
                </ul>
              </div>
            </div>

            <p className="auth-aside__note">
              Authentication preview only. Secure sign-in will be implemented
              later with Firebase Authentication.
            </p>
          </aside>

          <div className="auth-panel">
            <div className="auth-panel__head">
              <h1>Sign in to WaitLess</h1>
              <p>Choose your account type to preview the login form.</p>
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
                  <strong>Frontend preview only:</strong> Form validation passed,
                  but real authentication is not connected yet. No credentials
                  were sent or stored. You can explore the{' '}
                  <Link
                    to={role === 'business' ? '/business/dashboard' : '/explore'}
                    style={{ fontWeight: 600, textDecoration: 'underline' }}
                  >
                    {role === 'business' ? 'Business Dashboard' : 'customer pages'}
                  </Link>{' '}
                  directly in demo mode.
                </div>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Email Address <span className="form-required">*</span>
                </label>
                <input
                  id="login-email"
                  type="email"
                  className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                  placeholder={
                    role === 'business'
                      ? 'owner@yourbusiness.com'
                      : 'you@example.com'
                  }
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
                <label htmlFor="login-password" className="form-label">
                  Password <span className="form-required">*</span>
                </label>
                <div className="auth-password-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                    placeholder="Enter your password"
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

              <div className="auth-form__row">
                <label className="auth-checkbox">
                  <input type="checkbox" />
                  <span>Remember me (UI preview)</span>
                </label>
                <span className="form-hint">Password reset via Firebase later</span>
              </div>

              <button type="submit" className="btn btn--primary btn--lg btn--block">
                Sign In as {role === 'business' ? 'Business' : 'Customer'}
              </button>
            </form>

            <p className="auth-switch">
              Don&apos;t have an account?{' '}
              <Link to="/register">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Login
