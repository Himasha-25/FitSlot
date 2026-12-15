import { Link } from 'react-router-dom'
import styles from '../styles/NotFoundPage.module.css'

export default function NotFoundPage() {
  return (
    <main className={styles.page}>
      <h1>404 — Page Not Found</h1>
      <p>The page you're looking for doesn't exist or has been moved.</p>
      <nav aria-label="Recovery links" className={styles.links}>
        <Link to="/">Go to Home</Link>
        <Link to="/classes">Browse Classes</Link>
      </nav>
    </main>
  )
}
