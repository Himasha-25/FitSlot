import { getAvailabilityStatus } from '../../utils/getAvailabilityStatus'

export interface StatusBadgeProps {
  enrolled: number
  capacity: number
}

const CONFIG = {
  'available': { label: 'Available', className: 'badge badge--success' },
  'few-spots': { label: 'Few spots', className: 'badge badge--warning' },
  'full':       { label: 'Full',      className: 'badge badge--error'   },
} as const

export function StatusBadge({ enrolled, capacity }: StatusBadgeProps) {
  const status = getAvailabilityStatus(enrolled, capacity)
  const { label, className } = CONFIG[status]

  return (
    <span className={className}>
      {/* Decorative dot — colour reinforces the text, not the sole indicator */}
      <span className="badge__dot" aria-hidden="true" />
      {label}
    </span>
  )
}
