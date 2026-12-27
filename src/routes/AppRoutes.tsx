import { Routes, Route } from 'react-router-dom'
import Layout from '../components/Layout'
import ProtectedRoute from './ProtectedRoute'
import { lazyWithRetry } from '../utils/lazyWithRetry'

// All page components are lazy-loaded with retry so a stale chunk after a
// new deployment retries once before showing the error boundary fallback.
const HomePage           = lazyWithRetry(() => import('../pages/HomePage'))
const LoginPage          = lazyWithRetry(() => import('../pages/LoginPage'))
const ClassesPage        = lazyWithRetry(() => import('../pages/ClassesPage'))
const ClassDetailPage    = lazyWithRetry(() => import('../pages/ClassDetailPage'))
const MyBookingsPage     = lazyWithRetry(() => import('../pages/MyBookingsPage'))
const AdminClassesPage   = lazyWithRetry(() => import('../pages/AdminClassesPage'))
const AdminClassNewPage  = lazyWithRetry(() => import('../pages/AdminClassNewPage'))
const AdminClassEditPage = lazyWithRetry(() => import('../pages/AdminClassEditPage'))
const SchedulePage       = lazyWithRetry(() => import('../pages/SchedulePage'))
const TrainersPage       = lazyWithRetry(() => import('../pages/TrainersPage'))
const NotFoundPage       = lazyWithRetry(() => import('../pages/NotFoundPage'))
const ComponentsPage     = lazyWithRetry(() => import('../pages/ComponentsPage'))
const OffersPage         = lazyWithRetry(() => import('../pages/OffersPage'))
const AboutPage          = lazyWithRetry(() => import('../pages/AboutPage'))
const FaqPage            = lazyWithRetry(() => import('../pages/FaqPage'))

export default function AppRoutes() {
  // <Suspense> and the route-level <ErrorBoundary> live inside Layout so the
  // header and footer stay visible while a page chunk loads or if a page crashes.
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/"            element={<HomePage />} />
        <Route path="/login"       element={<LoginPage />} />
        <Route path="/classes"     element={<ClassesPage />} />
        <Route path="/classes/:id" element={<ClassDetailPage />} />
        <Route path="/schedule"     element={<SchedulePage />} />
        <Route path="/trainers"     element={<TrainersPage />} />
        <Route path="/offers"      element={<OffersPage />} />
        <Route path="/about"       element={<AboutPage />} />
        <Route path="/faq"         element={<FaqPage />} />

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

        {/* Dev-only component showcase */}
        <Route path="/components" element={<ComponentsPage />} />

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
