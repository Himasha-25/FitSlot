export type AvailabilityStatus = 'available' | 'few-spots' | 'full'

/** Shared threshold: spots left ≤ this value → "few-spots" warning */
export const FEW_SPOTS_THRESHOLD = 3

export function getAvailabilityStatus(
  enrolled: number,
  capacity: number,
): AvailabilityStatus {
  if (enrolled >= capacity) return 'full'
  if (capacity - enrolled <= FEW_SPOTS_THRESHOLD) return 'few-spots'
  return 'available'
}
