import './StatusBadge.css'

const BADGE_LABELS = {
  waiting: 'Waiting',
  serving: 'Serving',
  completed: 'Completed',
  skipped: 'Skipped',
  'no-show': 'No-show',
  online: 'Online',
  'walk-in': 'Walk-in',
  open: 'Tokens Open',
  paused: 'Paused',
  active: 'Active',
  inactive: 'Inactive',
}

/**
 * Small reusable pill used for token statuses, booking channels (online / walk-in),
 * and availability indicators across both customer and dashboard pages.
 */
function StatusBadge({ status, label }) {
  const normalized = String(status || '').toLowerCase()
  const displayLabel = label || BADGE_LABELS[normalized] || status

  return (
    <span className={`status-badge status-badge--${normalized}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      <span>{displayLabel}</span>
    </span>
  )
}

export default StatusBadge
