import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { Reveal } from '../components/Reveal'

interface TechItem {
  name: string
  purpose: string
}

const TECH_STACK: TechItem[] = [
  { name: 'React 19',            purpose: 'UI component model and rendering' },
  { name: 'TypeScript',          purpose: 'Static typing throughout the codebase' },
  { name: 'Vite',                purpose: 'Dev server and production bundler' },
  { name: 'Bootstrap 5',         purpose: 'Responsive layout and base component styles' },
  { name: 'TanStack Query',      purpose: 'Server-state caching and async data fetching' },
  { name: 'Zustand',             purpose: 'Lightweight global state (auth, theme, toasts)' },
  { name: 'React Hook Form + Zod', purpose: 'Form management and schema validation' },
  { name: 'React Router v6',     purpose: 'Client-side routing and protected routes' },
  { name: 'Vitest + RTL',        purpose: 'Unit and component testing' },
]

const STEPS = [
  { icon: 'bi-calendar3',        text: 'Browse the weekly schedule and filter by type, level or day.' },
  { icon: 'bi-bookmark-check',   text: 'Log in with a member account and press "Book" on any class detail page.' },
  { icon: 'bi-person-lines-fill', text: 'Visit My Bookings to review or cancel your reservations at any time.' },
]

export default function AboutPage() {
  useDocumentTitle('About | FitSlot')

  return (
    <main className="container py-4" id="main-content">
      <h1 className="section-heading">About FitSlot</h1>

      {/* What is FitSlot */}
      <section aria-labelledby="about-what" className="mb-5">
        <h2 id="about-what" className="h4 mb-3">What is FitSlot?</h2>
        <p>
          FitSlot is a fitness class booking demo application. It lets you browse a weekly
          schedule of gym classes, book a spot as a member, and manage those bookings — all
          from a single-page app that runs entirely in the browser.
        </p>
        <p className="mb-0">
          There is no real gym behind it. The classes, instructors and member accounts are
          all fictional, and no data is ever sent to a server.
        </p>
      </section>

      {/* How it works */}
      <Reveal>
        <section aria-labelledby="about-how" className="mb-5">
          <h2 id="about-how" className="h4 mb-3">How it works</h2>
          <ol className="list-unstyled d-flex flex-column gap-3 mb-0">
            {STEPS.map(({ icon, text }, i) => (
              <li key={icon} className="d-flex align-items-start gap-3">
                <span
                  className="d-inline-flex align-items-center justify-content-center flex-shrink-0 rounded-circle"
                  style={{ width: 40, height: 40, background: 'var(--color-orange-tint)', color: 'var(--color-orange)' }}
                  aria-hidden="true"
                >
                  <i className={`bi ${icon}`} />
                </span>
                <span>
                  <strong>{i + 1}.</strong> {text}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      {/* Built for learning */}
      <Reveal delayMs={80}>
        <section aria-labelledby="about-learning" className="mb-5">
          <h2 id="about-learning" className="h4 mb-3">Built for learning</h2>
          <p>
            FitSlot is a university coursework project for module <strong>5COSC026W — Advanced
            Client-Side Development</strong>. It was built to demonstrate a production-quality
            React SPA using modern tooling.
          </p>
          <p>
            Data comes from static JSON files served alongside the app. Nothing is stored on a
            server, accounts are simulated, and payments are entirely fictional.
          </p>

          <h3 className="h6 mt-4 mb-2">Tech stack</h3>
          <ul className="mb-0">
            {TECH_STACK.map(({ name, purpose }) => (
              <li key={name}>
                <strong>{name}</strong> — {purpose}
              </li>
            ))}
          </ul>
        </section>
      </Reveal>

      {/* Demo accounts */}
      <Reveal delayMs={160}>
        <section aria-labelledby="about-accounts" className="mb-5">
          <h2 id="about-accounts" className="h4 mb-3">Demo accounts</h2>
          <p>
            The accounts used to log in are completely fake — they exist only so you can
            explore the member and admin features without signing up for anything real.
          </p>
          <p className="mb-0">
            You can find the credentials on the{' '}
            <Link to="/login">Login page</Link>. Use the member account to book classes, or
            the admin account to create and edit the schedule.
          </p>
        </section>
      </Reveal>

      {/* CTA */}
      <Reveal delayMs={240}>
        <div className="pt-2">
          <Link to="/classes" className="btn btn-primary">
            Browse classes <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>
      </Reveal>
    </main>
  )
}
