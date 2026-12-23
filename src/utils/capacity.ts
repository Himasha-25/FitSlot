import { FEW_SPOTS_THRESHOLD } from './getAvailabilityStatus'

export type CapacityVariant = 'success' | 'warning' | 'danger'

export interface CapacityInfo {
  spotsLeft: number
  percentFull: number
  variant: CapacityVariant
}

/**
 * Derives display data for a capacity bar.
 * Thresholds mirror getAvailabilityStatus via the shared FEW_SPOTS_THRESHOLD constant.
 */
export function getCapacityInfo(enrolled: number, capacity: number): CapacityInfo {
  const spotsLeft = capacity > 0 ? Math.max(0, capacity - enrolled) : 0
  const percentFull = capacity > 0 ? Math.min(100, Math.round((enrolled / capacity) * 100)) : 100

  let variant: CapacityVariant
  if (spotsLeft === 0) {
    variant = 'danger'
  } else if (spotsLeft <= FEW_SPOTS_THRESHOLD) {
    variant = 'warning'
  } else {
    variant = 'success'
  }

  return { spotsLeft, percentFull, variant }
}
