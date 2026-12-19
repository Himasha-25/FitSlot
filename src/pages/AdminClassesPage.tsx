import { Link } from 'react-router-dom'

export default function AdminClassesPage() {
  return (
    <>
      <h1>Admin — Classes</h1>
      <p className="lead text-muted">Manage all classes here.</p>
      <Link to="/admin/classes/new" className="btn btn-primary">
        Create new class
      </Link>
    </>
  )
}
