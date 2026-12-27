import { getCapacityInfo } from '../utils/capacity'

export interface CapacityBarProps {
  enrolled: number
  capacity: number
  /** Show the text label below the bar. Defaults to true. */
  showLabel?: boolean
  size?: 'sm' | 'md'
}

export function CapacityBar({ enrolled, capacity, showLabel = true, size = 'md' }: CapacityBarProps) {
  const { spotsLeft, percentFull, variant } = getCapacityInfo(enrolled, capacity)

  const isFull = spotsLeft === 0
  const label = isFull ? 'Class is full' : `${enrolled} / ${capacity} spots taken · ${spotsLeft} left`

  return (
    <div>
      <div
        className={`progress${size === 'sm' ? ' progress-sm' : ''}`}
        style={{ height: size === 'sm' ? '6px' : '12px' }}
      >
        <div
          className={`progress-bar bg-${variant} capacity-bar__fill`}
          role="progressbar"
          /* Warning bar: force dark text so it stays readable on yellow (#ffc107) */
          style={{
            width: `${percentFull}%`,
            ...(variant === 'warning' ? { color: '#212529' } : {}),
          }}
          aria-valuenow={enrolled}
          aria-valuemin={0}
          aria-valuemax={capacity}
          aria-label="Class capacity"
        />
      </div>
      {showLabel && (
        <p className="small text-muted mb-0 mt-1">{label}</p>
      )}
    </div>
  )
}
