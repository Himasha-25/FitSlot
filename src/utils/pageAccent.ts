export type Accent = 'orange' | 'amber' | 'violet' | 'teal' | 'navy'

export function getPageAccent(pathname: string): Accent {
  // Normalise: strip trailing slash (except root)
  const p = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname

  if (p === '/' || p === '/classes' || p.startsWith('/classes/')) return 'orange'
  if (p === '/schedule') return 'amber'
  if (p === '/trainers') return 'violet'
  if (p === '/offers') return 'orange'
  if (p === '/my-bookings') return 'teal'
  if (p === '/about' || p === '/faq') return 'teal'
  if (p === '/login') return 'orange'
  if (p.startsWith('/admin')) return 'navy'
  return 'navy'
}
