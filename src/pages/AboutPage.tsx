import { Link } from 'react-router-dom'
import { Reveal } from '../components/Reveal'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const STEPS = [
  { icon: 'bi-calendar3', title: 'Find a class', text: 'Browse the weekly schedule and filter by type, level, or day.' },
  { icon: 'bi-bookmark-check', title: 'Save your spot', text: 'Sign in with a member demo account and book from any class page.' },
  { icon: 'bi-person-lines-fill', title: 'Manage bookings', text: 'Review or cancel your reservations any time from My Bookings.' },
]

export default function AboutPage() {
  useDocumentTitle('About | FitSlot')

  return (
    <main className="container py-4 py-lg-5 about-page" id="main-content">
      <header className="about-page__hero mb-4 mb-lg-5">
        <div className="about-page__hero-copy">
          <span className="about-page__eyebrow">
            <i className="bi bi-heart-pulse" aria-hidden="true" /> Move at your pace
          </span>
          <h1 className="section-heading">About FitSlot</h1>
          <p className="about-page__lead mb-0">
            A simple place to discover fitness classes, book a spot, and keep your week moving.
          </p>
        </div>
        <div className="about-page__hero-mark" aria-hidden="true">
          <i className="bi bi-activity" />
        </div>
      </header>

      <section className="about-page__overview mb-4 mb-lg-5" aria-labelledby="about-what">
        <div className="about-page__section-icon" aria-hidden="true">
          <i className="bi bi-lightning-charge" />
        </div>
        <div>
          <span className="about-page__kicker">A little about us</span>
          <h2 id="about-what" className="h3 mb-2">Fitness planning, made simple</h2>
          <p className="mb-0">
            FitSlot is a fitness class booking demo. Browse a weekly schedule, book a class as a
            member, and manage your reservations in one place. The classes, instructors, and
            accounts are fictional, and no real gym or payments are involved.
          </p>
        </div>
      </section>

      <Reveal>
        <section className="about-page__journey mb-4 mb-lg-5" aria-labelledby="about-how">
          <div className="about-page__section-heading">
            <div>
              <span className="about-page__kicker">Three easy steps</span>
              <h2 id="about-how" className="h3 mb-0">How FitSlot works</h2>
            </div>
            <span className="about-page__journey-note">Your next class is close</span>
          </div>
          <ol className="about-page__steps list-unstyled mb-0">
            {STEPS.map(({ icon, title, text }, i) => (
              <li className="about-page__step" key={icon}>
                <span className="about-page__step-number">0{i + 1}</span>
                <span className="about-page__step-icon" aria-hidden="true">
                  <i className={`bi ${icon}`} />
                </span>
                <h3 className="h5">{title}</h3>
                <p className="mb-0">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      <div className="about-page__details mb-4 mb-lg-5">
        <Reveal>
          <section className="about-page__detail-card" aria-labelledby="about-learning">
            <span className="about-page__detail-icon" aria-hidden="true">
              <i className="bi bi-mortarboard" />
            </span>
            <span className="about-page__kicker">The project</span>
            <h2 id="about-learning" className="h4">Built for learning</h2>
            <p className="mb-0">
              FitSlot is a university coursework project for module <strong>5COSC026W — Advanced
              Client-Side Development</strong>. It demonstrates a complete class-booking experience
              in the browser using sample data. Accounts and payments are simulated.
            </p>
          </section>
        </Reveal>

        <Reveal delayMs={80}>
          <section className="about-page__detail-card about-page__detail-card--accounts" aria-labelledby="about-accounts">
            <span className="about-page__detail-icon" aria-hidden="true">
              <i className="bi bi-person-lock" />
            </span>
            <span className="about-page__kicker">Try it yourself</span>
            <h2 id="about-accounts" className="h4">Demo accounts</h2>
            <p>
              Use a sample account to explore member bookings or the admin schedule tools. There’s
              nothing real to sign up for.
            </p>
            <Link to="/login" className="about-page__text-link">
              View demo details on the Login page <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </Link>
          </section>
        </Reveal>
      </div>

      <Reveal delayMs={100}>
        <section className="about-page__cta" aria-label="Explore FitSlot classes">
          <div>
            <span className="about-page__kicker">Ready when you are</span>
            <h2 className="h3 mb-1">Find your next favourite class</h2>
            <p className="mb-0">Take a look at what’s on this week.</p>
          </div>
          <Link to="/classes" className="btn btn-primary">
            Browse classes <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </section>
      </Reveal>
    </main>
  )
}
