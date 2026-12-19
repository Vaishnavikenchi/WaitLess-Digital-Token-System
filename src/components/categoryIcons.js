/*
 * Shared display formatting helpers used across customer and dashboard views.
 */

export function formatShortTime(isoString) {
  if (!isoString) return ''
  return new Date(isoString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatShortDate(isoString) {
  if (!isoString) return ''
  return new Date(isoString).toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatCurrency(amount) {
  const num = Number(amount) || 0
  return `₹${num.toLocaleString('en-IN')}`
}
