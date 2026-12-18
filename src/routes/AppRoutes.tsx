import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from '../components/Layout'
import ProtectedRoute from './ProtectedRoute'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const HomePage           = lazy(() => import('../pages/HomePage'))
const LoginPage          = lazy(() => import('../pages/LoginPage'))
const ClassesPage        = lazy(() => import('../pages/ClassesPage'))
const ClassDetailPage    = lazy(() => import('../pages/ClassDetailPage'))
const MyBookingsPage     = lazy(() => import('../pages/MyBookingsPage'))
const AdminClassesPage   = lazy(() => import('../pages/AdminClassesPage'))
const AdminClassNewPage  = lazy(() => import('../pages/AdminClassNewPage'))
const AdminClassEditPage = lazy(() => import('../pages/AdminClassEditPage'))
const NotFoundPage       = lazy(() => import('../pages/NotFoundPage'))
const ComponentsPage     = lazy(() => import('../pages/ComponentsPage'))

export default function AppRoutes() {
  return (
    // One Suspense boundary wraps all lazy pages — avoids per-route boilerplate
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route element={<Layout />}>
          {/* Public */}
          <Route path="/"            element={<HomePage />} />
          <Route path="/login"       element={<LoginPage />} />
          <Route path="/classes"     element={<ClassesPage />} />
          <Route path="/classes/:id" element={<ClassDetailPage />} />

          {/* Member-only */}
          <Route element={<ProtectedRoute allowedRoles={['member']} />}>
            <Route path="/my-bookings" element={<MyBookingsPage />} />
          </Route>

          {/* Admin-only */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/classes"          element={<AdminClassesPage />} />
            <Route path="/admin/classes/new"      element={<AdminClassNewPage />} />
            <Route path="/admin/classes/:id/edit" element={<AdminClassEditPage />} />
          </Route>

          {/* Dev-only component showcase — remove before submission */}
          <Route path="/components" element={<ComponentsPage />} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
