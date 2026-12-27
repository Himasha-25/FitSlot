import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { Accordion } from '../components/Accordion'
import { FAQ_ITEMS } from '../constants/faq'

export default function FaqPage() {
  useDocumentTitle('FAQ | FitSlot')

  const items = FAQ_ITEMS.map(({ id, question, answer }) => ({
    id,
    title: question,
    content: <p className="mb-0">{answer}</p>,
  }))

  return (
    <main className="container py-4" id="main-content">
      <h1 className="section-heading">Frequently asked questions</h1>
      <p className="text-muted mb-4">
        Quick answers about how FitSlot works. Remember — this is a demo app, so
        nothing here involves real money, real accounts or real gym classes.
      </p>

      <Accordion items={items} />

      <div className="mt-5 pt-2 border-top">
        <p className="mb-2 fw-semibold">Still stuck?</p>
        <div className="d-flex flex-wrap gap-3">
          <Link to="/classes" className="btn btn-primary btn-sm">
            Browse classes
          </Link>
          <Link to="/about" className="btn btn-outline-secondary btn-sm">
            About FitSlot
          </Link>
        </div>
      </div>
    </main>
  )
}
