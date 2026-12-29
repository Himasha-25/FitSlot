import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../hooks/useToast'
import { Reveal } from '../components/Reveal'
import { OfferCard } from '../components/OfferCard'
import { PlanCard, DEMO_NOTE_ID } from '../components/PlanCard'
import { OFFERS, PLANS } from '../constants/offers'
import type { Plan } from '../constants/offers'

// Sort so the popular plan appears first on mobile (order changes via CSS at lg+)
const SORTED_PLANS = [...PLANS].sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0))

export default function OffersPage() {
  useDocumentTitle('Offers | FitSlot')
  const toast = useToast()

  const handleChoose = useCallback(
    (plan: Plan) => {
      toast.info(
        `Demo only: you picked the ${plan.name} plan. No payment was taken.`,
      )
    },
    [toast],
  )

  return (
    <main className="container py-4" id="main-content">
      <header className="offers-page__hero mb-4">
        <div className="offers-page__intro">
          <span className="offers-page__eyebrow">Find your FitSlot</span>
          <h1 className="section-heading">Offers and membership</h1>
      <p className="text-muted mb-3">
        Find the option that fits your routine — from a single drop-in to a full year of unlimited classes.
          </p>
        </div>
        <span className="offers-page__hero-icon" aria-hidden="true">
          <i className="bi bi-ticket-perforated-fill" />
        </span>
      </header>

      <div
        className="offers-page__demo-note alert d-flex align-items-center gap-2 mb-5"
        role="note"
        id={DEMO_NOTE_ID}
      >
        <i className="bi bi-info-circle-fill flex-shrink-0" aria-hidden="true" />
        <span>
          <strong>Demo only:</strong> no real payments are taken. All prices shown are fictional and for demonstration purposes only.
        </span>
      </div>

      {/* ── Current offers ── */}
      <Reveal>
        <h2 className="offers-page__section-title h4 mb-4">
          <span className="offers-page__section-icon" aria-hidden="true"><i className="bi bi-tag-fill" /></span>
          Current offers
        </h2>
        <div className="row row-cols-1 row-cols-md-3 g-4 mb-5">
          {OFFERS.map((offer) => (
            <div key={offer.id} className="col">
              <OfferCard offer={offer} />
            </div>
          ))}
        </div>
      </Reveal>

      {/* ── Membership plans ── */}
      <Reveal delayMs={100}>
        <h2 className="offers-page__section-title h4 mb-4">
          <span className="offers-page__section-icon" aria-hidden="true"><i className="bi bi-person-vcard" /></span>
          Membership plans
        </h2>
        <div className="row row-cols-1 row-cols-lg-3 g-4">
          {SORTED_PLANS.map((plan) => (
            <div key={plan.id} className="col">
              <PlanCard plan={plan} onChoose={handleChoose} />
            </div>
          ))}
        </div>
        <p className="mt-4 mb-0 text-muted">
          Questions about how this works?{' '}
          <Link to="/faq">Read the FAQ</Link>.
        </p>
      </Reveal>
    </main>
  )
}
