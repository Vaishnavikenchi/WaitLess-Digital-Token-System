import { Inbox } from 'lucide-react'
import './EmptyState.css'

/**
 * Reusable empty-state panel shown when searches, queues or booking lists
 * have no matching records.
 */
function EmptyState({ icon, title, description, action }) {
  const Icon = icon || Inbox

  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">
        <Icon size={24} strokeWidth={1.8} />
      </span>
      <h3 className="empty-state__title">{title}</h3>
      {description && <p className="empty-state__description">{description}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  )
}

export default EmptyState
