import { Link } from 'react-router-dom'
import { Reveal } from './Reveal'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4">
          {/* Brand column */}
          <Reveal as="div" className="col-12 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span
                className="brand-mark"
                aria-hidden="true"
                style={{ width: 28, height: 28, fontSize: '0.85rem' }}
              >
                <i className="bi bi-lightning-charge-fill" />
              </span>
              <span className="site-footer__brand">FitSlot</span>
            </div>
            <p className="site-footer__tagline mb-0">
              Find your slot. Own your workout.
            </p>
          </Reveal>

          {/* Quick links column — slight delay so columns stagger */}
          <Reveal as="div" className="col-12 col-md-6" delayMs={80}>
            <p className="site-footer__heading mb-2">Quick links</p>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/classes">Classes</Link></li>
              <li><Link to="/login">Login</Link></li>
            </ul>
          </Reveal>
        </div>

        <div className="site-footer__bottom text-center">
          <p className="mb-1">© {new Date().getFullYear()} FitSlot — University Coursework Project</p>
          <p className="mb-0">Demo data only. Not a real booking service.</p>
        </div>
      </div>
    </footer>
  )
}
