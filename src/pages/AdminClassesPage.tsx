import { Link } from 'react-router-dom'

export default function AdminClassesPage() {
  return (
    <main className="container">
      <h1>Admin — Classes</h1>
      <p>Manage all classes here.</p>
      <Link to="/admin/classes/new">Create new class</Link>
    </main>
  )
}
