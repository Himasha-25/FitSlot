import type { CSSProperties } from 'react'
import { getAvatarColorIndex } from '../utils/instructors'

export interface TrainerAvatarProps {
  name: string
  accent: string
}

const SKIN_TONES = ['#E7B18B', '#C98A63', '#A96747', '#754936']
const HAIR_TONES = ['#182434', '#34241F', '#5A3828', '#26211F']

/** A local vector portrait keeps trainer cards personal without remote image requests. */
export function TrainerAvatar({ name, accent }: TrainerAvatarProps) {
  const variant = getAvatarColorIndex(name, SKIN_TONES.length)
  const skin = SKIN_TONES[variant]
  const hair = HAIR_TONES[variant]
  const style = { '--trainer-accent': accent } as CSSProperties

  return (
    <div className="instructor-card__avatar" style={style} aria-hidden="true">
      <svg viewBox="0 0 88 88" focusable="false">
        <circle cx="44" cy="44" r="44" fill="var(--trainer-accent)" />
        <circle cx="44" cy="44" r="35" fill="rgba(255,255,255,0.12)" />
        <path d="M8 88c2-18 13-28 36-28s34 10 36 28" fill={hair} />
        <path d="M34 54h20v14H34z" fill={skin} />
        <ellipse cx="25" cy="40" rx="4" ry="7" fill={skin} />
        <ellipse cx="63" cy="40" rx="4" ry="7" fill={skin} />
        <path d="M26 34c0-15 7-23 18-23s18 8 18 23v9c0 13-8 22-18 22s-18-9-18-22z" fill={skin} />
        {variant === 0 && <path d="M25 36c-2-17 6-28 19-28 15 0 22 11 19 27-7-1-13-5-17-10-4 6-12 10-21 11z" fill={hair} />}
        {variant === 1 && <path d="M25 37c-3-16 5-27 19-27 15 0 23 11 19 27-5-5-9-7-12-8-6 5-15 8-26 8z" fill={hair} />}
        {variant === 2 && <path d="M25 38c-3-17 5-29 19-29 15 0 22 12 19 29l-5 20-5-17c-8-1-16-5-21-11-1 8-4 13-7 16z" fill={hair} />}
        {variant === 3 && <path d="M24 37c-2-17 6-27 20-27s22 10 20 27c-5-3-8-7-9-12-7 5-17 7-31 6z" fill={hair} />}
        <path d="M34 39h5m10 0h5" stroke="#34241F" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="36.5" cy="43" r="1.5" fill="#182434" />
        <circle cx="51.5" cy="43" r="1.5" fill="#182434" />
        <path d="M40 53c2 2 6 2 8 0" fill="none" stroke="#754936" strokeWidth="2" strokeLinecap="round" />
        <path d="M25 88c3-11 10-17 19-17s16 6 19 17" fill={accent} />
      </svg>
    </div>
  )
}
