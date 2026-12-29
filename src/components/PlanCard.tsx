import { Button } from './ui/Button'
import type { Plan } from '../constants/offers'
import { formatPrice, getAnnualSavingsPercent, getMonthlyEquivalent } from '../utils/plans'
import { PLANS } from '../constants/offers'

interface Props {
  plan: Plan
  onChoose: (plan: Plan) => void
}

const DEMO_NOTE_ID = 'demo-payment-note'

const monthlyPlan = PLANS.find((p) => p.id === 'plan-monthly')

export function PlanCard({ plan, onChoose }: Props) {
  const savingsPercent =
    plan.period === 'per year' && monthlyPlan
      ? getAnnualSavingsPercent(monthlyPlan.priceCents, plan.priceCents)
      : 0

  const monthlyEquiv =
    plan.period === 'per year' ? getMonthlyEquivalent(plan.priceCents) : 0

  const borderClass = plan.popular ? 'border-primary border-2' : 'border-0'

  return (
    <div className={`membership-plan-card card h-100 shadow-sm ${borderClass}`}>
      <div className="card-body d-flex flex-column gap-3 p-4">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <h3 className="h5 mb-0">{plan.name}</h3>
          {plan.popular && (
            <span className="badge rounded-pill text-bg-primary">Most popular</span>
          )}
        </div>

        <div>
          <span className="display-6 fw-bold">{formatPrice(plan.priceCents)}</span>
          <span className="text-muted ms-1">/ {plan.period.replace('per ', '')}</span>
        </div>

        {savingsPercent > 0 && (
          <p className="text-success small mb-0">
            Save {savingsPercent}% vs monthly &mdash; {formatPrice(monthlyEquiv)} / month
          </p>
        )}

        <p className="text-muted small mb-0">{plan.description}</p>

        <ul className="list-unstyled d-flex flex-column gap-2 mb-0 flex-grow-1">
          {plan.features.map((f) => (
            <li key={f.text} className="d-flex align-items-center gap-2">
              <i
                className={`bi ${f.included ? 'bi-check-circle-fill text-success' : 'bi-dash-circle text-secondary'}`}
                aria-hidden="true"
              />
              <span className="visually-hidden">{f.included ? 'Included:' : 'Not included:'}</span>
              <span className={f.included ? '' : 'text-muted'}>{f.text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto">
          <Button
            fullWidth
            onClick={() => onChoose(plan)}
            aria-describedby={DEMO_NOTE_ID}
          >
            Choose {plan.name}
          </Button>
        </div>
      </div>
    </div>
  )
}

export { DEMO_NOTE_ID }
