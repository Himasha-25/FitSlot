import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getNavLinks } from '../routes/navLinks'
import { useBackgroundStore } from '../store/backgroundStore'

const CURRENT_YEAR = new Date().getFullYear()

const ABOUT_ITEMS = [
  { icon: 'bi-info-circle',  text: 'University coursework project' },
  { icon: 'bi-shield-lock',  text: 'Demo accounts only, no real data' },
  { icon: 'bi-arrow-repeat', text: 'Data resets on refresh' },
]

function BgMotionButton() {
  const animated      = useBackgroundStore((s) => s.animated)
  const toggleAnimated = useBackgroundStore((s) => s.toggleAnimated)
  const label       = animated ? 'Pause background animation' : 'Play background animation'
  const visibleText = animated ? 'Pause background' : 'Play background'
  const icon        = animated ? 'bi-pause-circle' : 'bi-play-circle'

  return (
    <button
      type="button"
      className="site-footer__back-top"
      onClick={toggleAnimated}
      aria-label={label}
    >
      <i className={`bi ${icon}`} aria-hidden="true" />
      {visibleText}
    </button>
  )
}

function BgIntensityGroup() {
  const intensity    = useBackgroundStore((s) => s.intensity)
  const setIntensity = useBackgroundStore((s) => s.setIntensity)

  return (
    <div
      role="group"
      aria-label="Background glow strength"
      className="site-footer__intensity"
    >
      <span className="site-footer__intensity-label">Glow</span>
      <button
        type="button"
        className="site-footer__intensity-btn"
        aria-pressed={intensity === 'calm'}
        title="Use a softer background glow"
        onClick={() => setIntensity('calm')}
      >
        Calm
      </button>
      <button
        type="button"
        className="site-footer__intensity-btn"
        aria-pressed={intensity === 'vivid'}
        title="Use a brighter background glow"
        onClick={() => setIntensity('vivid')}
      >
        Vivid
      </button>
    </div>
  )
}

function scrollToTop() {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'instant' as ScrollBehavior
    : 'smooth'
  window.scrollTo({ top: 0, behavior })
  // Return focus to the skip-link target (main heading or #main-content)
  const target =
    document.querySelector<HTMLElement>('#main-content h1') ??
    document.querySelector<HTMLElement>('#main-content')
  target?.focus({ preventScroll: true })
}

export default function Footer() {
  const { user } = useAuth()
  const exploreLinks = getNavLinks('footer-explore', null)
  const accountLinks = getNavLinks('footer-account', user ?? null)
  const aboutLinks   = getNavLinks('footer-about', null)

  return (
    <footer className="site-footer">
      <div className="container">
        <nav aria-label="Footer">
          <div className="row g-4 g-lg-5">

            {/* Column 1 — Brand */}
            <div className="col-12 col-md-6 col-lg-3">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="brand-mark" aria-hidden="true" style={{ width: 28, height: 28, fontSize: '0.85rem' }}>
                  <i className="bi bi-lightning-charge-fill" />
                </span>
                <span className="site-footer__brand">FitSlot</span>
              </div>
              <p className="site-footer__tagline mb-1">Find your slot. Own your workout.</p>
              <p className="site-footer__desc mb-0">
                A demo fitness class booking app built as a university project.
              </p>
            </div>

            {/* Column 2 — Explore */}
            <div className="col-12 col-md-6 col-lg-3">
              <h2 className="site-footer__heading h6">Explore</h2>
              <ul className="list-unstyled mb-0">
                {exploreLinks.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="site-footer__link">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3 — Your account */}
            <div className="col-12 col-md-6 col-lg-3">
              <h2 className="site-footer__heading h6">Your account</h2>
              <ul className="list-unstyled mb-0">
                {accountLinks.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="site-footer__link">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4 — About */}
            <div className="col-12 col-md-6 col-lg-3">
              <h2 className="site-footer__heading h6">About</h2>
              <ul className="list-unstyled mb-3">
                {aboutLinks.map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="site-footer__link">{label}</Link>
                  </li>
                ))}
              </ul>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                {ABOUT_ITEMS.map(({ icon, text }) => (
                  <li key={text} className="d-flex align-items-start gap-2 site-footer__about-item">
                    <i className={`bi ${icon} flex-shrink-0 mt-1`} aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </nav>

        {/* Bottom bar */}
        <div className="site-footer__bottom d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex flex-column flex-sm-row align-items-center gap-2 gap-sm-3">
            <span>© {CURRENT_YEAR} FitSlot</span>
            <span className="d-none d-sm-inline site-footer__bottom-sep" aria-hidden="true">·</span>
            <span>Built with React, TypeScript and Bootstrap</span>
          </div>
          <div className="site-footer__tools">
            <BgIntensityGroup />
            <BgMotionButton />
            <button
              type="button"
              className="site-footer__back-top"
              onClick={scrollToTop}
            >
              <i className="bi bi-arrow-up" aria-hidden="true" />
              Back to top
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
