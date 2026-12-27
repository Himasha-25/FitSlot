import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export interface TypeMarqueeItem {
  type: string
  count: number
  iconClass: string
}

export interface TypeMarqueeProps {
  types: TypeMarqueeItem[]
}

function createChip(item: TypeMarqueeItem) {
  return (
    <Link
      key={item.type}
      to={`/classes?type=${item.type}`}
      className="btn btn-outline-primary type-chip type-marquee__chip"
    >
      <i className={`bi ${item.iconClass}`} aria-hidden="true" />
      {item.type}
      <span className="badge rounded-pill ms-1" style={{ background: 'var(--color-orange)', color: '#fff' }}>
        {item.count}
      </span>
    </Link>
  )
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function TypeMarquee({ types }: TypeMarqueeProps) {
  const [motionAllowed, setMotionAllowed] = useState(() => !prefersReducedMotion())
  const [isInView, setIsInView] = useState(false)
  const regionRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setMotionAllowed(!query.matches)
    query.addEventListener('change', updateMotion)
    return () => query.removeEventListener('change', updateMotion)
  }, [])

  useEffect(() => {
    if (!motionAllowed || !regionRef.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { threshold: 0.1 })
    observer.observe(regionRef.current)
    return () => observer.disconnect()
  }, [motionAllowed])

  const moving = motionAllowed && types.length > 0

  return (
    <section
      ref={regionRef}
      className={`type-marquee${(typeof IntersectionObserver !== 'undefined' && !isInView) ? ' type-marquee--paused' : ''}${moving ? ' type-marquee--moving' : ''}`}
      role="region"
      aria-label="Browse classes by type"
    >

      <div className="type-marquee__viewport">
        <div className="type-marquee__track">
          <div className="type-marquee__set">
            {types.map(createChip)}
          </div>
          {moving && (
            <div className="type-marquee__set" aria-hidden="true" inert>
              {types.map(createChip)}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
