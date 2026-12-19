import {
  Building2,
  FlaskConical,
  Hospital,
  Scissors,
  Stethoscope,
  Wrench,
} from 'lucide-react'

/**
 * Renders the appropriate Lucide icon for a business category.
 * Using a static component with a switch satisfies React's compiler lint rule
 * ("react-hooks/static-components") and keeps icon usage consistent app-wide.
 */
function CategoryIcon({ category, size = 24, strokeWidth = 1.9, className = '' }) {
  switch (category) {
    case 'Clinic':
      return <Stethoscope size={size} strokeWidth={strokeWidth} className={className} />
    case 'Hospital':
      return <Hospital size={size} strokeWidth={strokeWidth} className={className} />
    case 'Diagnostic Centre':
      return <FlaskConical size={size} strokeWidth={strokeWidth} className={className} />
    case 'Salon':
      return <Scissors size={size} strokeWidth={strokeWidth} className={className} />
    case 'Service Centre':
      return <Wrench size={size} strokeWidth={strokeWidth} className={className} />
    default:
      return <Building2 size={size} strokeWidth={strokeWidth} className={className} />
  }
}

export default CategoryIcon
