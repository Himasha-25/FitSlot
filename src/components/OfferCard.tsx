import { Link } from 'react-router-dom'
import type { Offer } from '../constants/offers'

interface Props {
  offer: Offer
}

export function OfferCard({ offer }: Props) {
  return (
    <div className="current-offer-card card h-100 border-0 shadow-sm">
      <div className="card-body d-flex flex-column gap-3 p-4">
        <div
          className="current-offer-card__icon d-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-10"
          style={{ width: 56, height: 56 }}
        >
          <i className={`bi ${offer.icon} fs-4 text-primary`} aria-hidden="true" />
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <h3 className="h5 mb-0">{offer.title}</h3>
          {offer.badge && (
            <span className="badge rounded-pill text-bg-warning">{offer.badge}</span>
          )}
        </div>

        <p className="text-muted mb-0 flex-grow-1">{offer.description}</p>

        <Link to={offer.ctaTo} className="current-offer-card__cta btn btn-outline-primary align-self-start mt-auto">
          {offer.ctaLabel}
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
