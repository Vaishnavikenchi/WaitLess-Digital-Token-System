import './LoadingSpinner.css'

/**
 * Minimal accessible loading indicator ready for async Firebase calls later.
 */
function LoadingSpinner({ label = 'Loading...', size = 'md' }) {
  return (
    <div className={`spinner-wrap spinner-wrap--${size}`} role="status">
      <span className="spinner" aria-hidden="true" />
      {label && <span className="spinner__label">{label}</span>}
    </div>
  )
}

export default LoadingSpinner
