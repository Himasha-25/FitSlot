import type { ElementType, ReactNode, CSSProperties } from 'react'
import { useInView } from '../hooks/useInView'

export interface RevealProps {
  children: ReactNode
  /** Extra delay before the animation starts (ms). Default 0. */
  delayMs?: number
  /** Rendered element tag. Default "div". */
  as?: keyof JSX.IntrinsicElements
  className?: string
}

/**
 * Wraps children in a scroll-triggered fade+slide reveal.
 * The "reveal" class sets opacity:0 / translateY(16px) only when
 * @media (prefers-reduced-motion: no-preference) is active, so content
 * is always visible without JS or with reduced motion.
 * "is-visible" triggers the CSS transition to opacity:1 / translateY(0).
 */
export function Reveal({
  children,
  delayMs = 0,
  as: Tag = 'div',
  className = '',
}: RevealProps) {
  const [ref, inView] = useInView()

  const style: CSSProperties = delayMs
    ? ({ transitionDelay: `${delayMs}ms` } as CSSProperties)
    : {}

  const classes = ['reveal', inView ? 'is-visible' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    // Cast needed because TypeScript can't narrow ElementType from keyof JSX.IntrinsicElements
    // through the polymorphic `as` pattern without a more complex generic setup.
    // The runtime value is always a valid HTML tag string.
    <Tag
      ref={ref as React.Ref<HTMLElement>}
      className={classes}
      style={style}
    >
      {children}
    </Tag>
  )
}
