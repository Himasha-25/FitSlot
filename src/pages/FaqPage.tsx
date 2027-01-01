import { Link } from 'react-router-dom'
import { Accordion } from '../components/Accordion'
import { FAQ_ITEMS } from '../constants/faq'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function FaqPage() {
  useDocumentTitle('FAQ | FitSlot')

  const items = FAQ_ITEMS.map(({ id, question, answer }) => ({
    id,
    title: question,
    content: <p className="mb-0">{answer}</p>,
  }))

  return (
    <main className="container py-4 py-lg-5 faq-page" id="main-content">
      <header className="faq-page__hero mb-4 mb-lg-5">
        <div className="faq-page__hero-copy">
          <span className="faq-page__eyebrow">
            <i className="bi bi-chat-square-text" aria-hidden="true" /> Help centre
          </span>
          <h1 className="section-heading">Frequently asked questions</h1>
          <p className="faq-page__intro mb-0">
            Find quick answers about booking classes, managing your account, and using FitSlot.
          </p>
        </div>
        <div className="faq-page__hero-icon" aria-hidden="true">
          <i className="bi bi-question-lg" />
        </div>
      </header>

      <section className="faq-page__content" aria-labelledby="faq-list-heading">
        <div className="faq-page__section-heading">
          <div>
            <h2 id="faq-list-heading" className="h4 mb-1">Your questions, answered</h2>
            <p className="text-muted mb-0">Choose a question to see more details.</p>
          </div>
          <span className="faq-page__count">{FAQ_ITEMS.length} answers</span>
        </div>

        <Accordion items={items} />

        <aside className="faq-page__help" aria-labelledby="faq-help-heading">
          <span className="faq-page__help-icon" aria-hidden="true">
            <i className="bi bi-compass" />
          </span>
          <div className="faq-page__help-copy">
            <h2 id="faq-help-heading" className="h5 mb-1">Ready to get moving?</h2>
            <p className="mb-0">Explore the schedule or learn a little more about FitSlot.</p>
          </div>
          <div className="faq-page__actions">
            <Link to="/classes" className="btn btn-primary">
              Browse classes <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
            <Link to="/about" className="btn btn-outline-secondary">
              About FitSlot
            </Link>
          </div>
        </aside>
      </section>
    </main>
  )
}
