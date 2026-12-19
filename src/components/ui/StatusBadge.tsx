import { getAvailabilityStatus } from '../../utils/getAvailabilityStatus'

export interface StatusBadgeProps {
  enrolled: number
  capacity: number
}

const CONFIG = {
  'available': { label: 'Available', className: 'badge text-bg-success' },
  'few-spots': { label: 'Few spots', className: 'badge text-bg-warning' },
  'full':      { label: 'Full',      className: 'badge text-bg-danger'  },
} as const

export function StatusBadge({ enrolled, capacity }: StatusBadgeProps) {
  const status = getAvailabilityStatus(enrolled, capacity)
  const { label, className } = CONFIG[status]

  return <span className={className}>{label}</span>
}
