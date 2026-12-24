import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore, isSessionValid } from '../store/authStore'
import type { UserRole } from '../types'

interface Props {
  allowedRoles?: UserRole[]
}

export default function ProtectedRoute({ allowedRoles }: Props) {
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  // isSessionValid is a pure read — safe to call during render
  if (!isSessionValid(user)) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
