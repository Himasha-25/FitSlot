import type { CSSProperties } from 'react'
import { useCountUp } from '../hooks/useCountUp'

export interface AnimatedNumberProps {
  value: number
  durationMs?: number
  className?: string
  style?: CSSProperties
}

export function AnimatedNumber({ value, durationMs, className, style }: AnimatedNumberProps) {
  const [ref, displayed] = useCountUp(value, durationMs ? { durationMs } : undefined)
  return (
    <span
      ref={ref as React.Ref<HTMLSpanElement>}
      className={className}
      style={{ fontVariantNumeric: 'tabular-nums', display: 'inline-block', ...style }}
    >
      <span aria-hidden="true">{displayed}</span>
      <span className="visually-hidden">{value}</span>
    </span>
  )
}
