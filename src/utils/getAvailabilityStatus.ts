export type AvailabilityStatus = 'available' | 'few-spots' | 'full'

export function getAvailabilityStatus(
  enrolled: number,
  capacity: number,
): AvailabilityStatus {
  if (enrolled >= capacity) return 'full'
  if (capacity - enrolled <= 3) return 'few-spots'
  return 'available'
}
