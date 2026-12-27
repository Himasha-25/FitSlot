export interface Offer {
  id: string
  title: string
  description: string
  icon: string
  badge?: string
  ctaLabel: string
  ctaTo: string
}

export interface PlanFeature {
  text: string
  included: boolean
}

export interface Plan {
  id: string
  name: string
  priceCents: number
  period: 'per class' | 'per month' | 'per year'
  features: PlanFeature[]
  popular?: boolean
  description: string
}

export const OFFERS: Offer[] = [
  {
    id: 'offer-first-class',
    title: 'First class on us',
    description:
      'New to FitSlot? Your very first session is completely free — no strings attached. Pick any class, show up, and see if it clicks.',
    icon: 'bi-gift',
    badge: 'New members',
    ctaLabel: 'Browse classes',
    ctaTo: '/classes',
  },
  {
    id: 'offer-bring-a-friend',
    title: 'Bring a friend',
    description:
      'Book two spots in the same class within a single booking window and both of you get in for the price of one. The more the merrier.',
    icon: 'bi-people',
    badge: 'Limited spots',
    ctaLabel: 'See the schedule',
    ctaTo: '/schedule',
  },
  {
    id: 'offer-student',
    title: 'Student discount',
    description:
      'Show a valid student ID at the front desk and receive a reduced rate on any drop-in session or monthly membership. Valid all year round.',
    icon: 'bi-mortarboard',
    ctaLabel: 'View membership plans',
    ctaTo: '/offers',
  },
]

const SHARED_FEATURES: PlanFeature[] = [
  { text: 'Access to all class types', included: true },
  { text: 'Free cancellation until 2 hours before', included: true },
  { text: 'Online booking', included: true },
]

export const PLANS: Plan[] = [
  {
    id: 'plan-dropin',
    name: 'Drop-in',
    priceCents: 1200,
    period: 'per class',
    description: 'Pay as you go — ideal if you want to try a class before committing.',
    features: [
      ...SHARED_FEATURES,
      { text: 'Unlimited classes per month', included: false },
      { text: 'Priority booking window', included: false },
      { text: 'Guest passes', included: false },
    ],
  },
  {
    id: 'plan-monthly',
    name: 'Monthly',
    priceCents: 4900,
    period: 'per month',
    description: 'Unlimited classes every month with priority access to new sessions.',
    popular: true,
    features: [
      ...SHARED_FEATURES,
      { text: 'Unlimited classes per month', included: true },
      { text: 'Priority booking window', included: true },
      { text: 'Guest passes', included: false },
    ],
  },
  {
    id: 'plan-annual',
    name: 'Annual',
    priceCents: 46800,
    period: 'per year',
    description: 'Everything in Monthly, plus guest passes and the best value per session.',
    features: [
      ...SHARED_FEATURES,
      { text: 'Unlimited classes per month', included: true },
      { text: 'Priority booking window', included: true },
      { text: 'Guest passes (2 per month)', included: true },
    ],
  },
]
