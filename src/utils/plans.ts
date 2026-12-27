export function formatPrice(
  cents: number,
  currency = 'USD',
  locale = 'en-US',
): string {
  if (cents === 0) return 'Free'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(cents / 100)
}

export function getAnnualSavingsPercent(
  monthlyCents: number,
  annualCents: number,
): number {
  if (monthlyCents <= 0) return 0
  const annualIfMonthly = monthlyCents * 12
  if (annualCents >= annualIfMonthly) return 0
  return Math.round(((annualIfMonthly - annualCents) / annualIfMonthly) * 100)
}

export function getMonthlyEquivalent(annualCents: number): number {
  return Math.round(annualCents / 12)
}
