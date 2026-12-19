import { createContext, useContext } from 'react'

export const QueueContext = createContext(null)

/**
 * Custom hook so any component can read businesses, services, tokens,
 * and actions without passing props through many layers ("prop drilling").
 */
export function useQueue() {
  const context = useContext(QueueContext)
  if (!context) {
    throw new Error('useQueue must be used inside a <QueueProvider>')
  }
  return context
}
