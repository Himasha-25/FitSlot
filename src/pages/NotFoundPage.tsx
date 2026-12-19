import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="text-center py-5">
      <p className="display-1 fw-bold text-primary mb-0">404</p>
      <h1 className="h3 mb-3">Page Not Found</h1>
      <p className="text-muted mb-4">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <nav aria-label="Recovery links" className="d-flex gap-3 justify-content-center flex-wrap">
        <Link to="/" className="btn btn-primary">
          Go to Home
        </Link>
        <Link to="/classes" className="btn btn-outline-secondary">
          Browse Classes
        </Link>
      </nav>
    </div>
  )
}
