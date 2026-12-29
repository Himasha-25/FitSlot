import { useEffect, useRef, useState } from 'react'
import { shouldAutoplayVideo, getConnectionInfo } from '../utils/mediaPreference'
import '../styles/hero-video.css'

export interface VideoSource {
  src: string
  type: string
}

export interface HeroVideoProps {
  sources: VideoSource[]
  poster: string
  children: React.ReactNode
}

/** Reads reduced-motion preference once at call time. */
function getPrefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function HeroVideo({ sources, poster, children }: HeroVideoProps) {
  const base = import.meta.env.BASE_URL

  const autoplay = shouldAutoplayVideo({
    prefersReducedMotion: getPrefersReducedMotion(),
    ...getConnectionInfo(),
    isNarrowScreen: typeof window !== 'undefined' && window.innerWidth < 576,
  })

  const videoRef = useRef<HTMLVideoElement | null>(null)
  // true = show poster (either no-autoplay mode, or video errored)
  const [usePoster, setUsePoster] = useState(!autoplay)

  useEffect(() => {
    if (!autoplay) return

    const video = videoRef.current
    if (!video) return

    let active = true

    video.play().catch((err: unknown) => {
      // AbortError means a pause() interrupted play() — not a policy block.
      // Only fall back to poster for genuine policy rejections.
      if (active && err instanceof DOMException && err.name !== 'AbortError') {
        setUsePoster(true)
      }
    })

    const handleVisibility = () => {
      if (!active) return
      if (document.visibilityState === 'hidden') {
        video.pause()
      } else {
        video.play().catch(() => { /* tab re-focus: ignore */ })
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      active = false
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [autoplay])

  const posterUrl = `${base}${poster.replace(/^\//, '')}`

  return (
    <div className="hero-video">
      {usePoster ? (
        /* Poster-only mode: no video element, no download */
        <img
          src={posterUrl}
          alt=""
          aria-hidden="true"
          width={1280}
          height={560}
          fetchPriority="high"
          loading="eager"
          className="hero-video__poster"
        />
      ) : (
        <video
          ref={videoRef}
          className="hero-video__video"
          muted
          loop
          playsInline
          preload="metadata"
          poster={posterUrl}
          aria-hidden="true"
          tabIndex={-1}
          onError={() => setUsePoster(true)}
        >
          {sources.map((s) => (
            <source key={s.type} src={`${base}${s.src.replace(/^\//, '')}`} type={s.type} />
          ))}
        </video>
      )}

      {/* Scrim: dark gradient over video/poster for text contrast */}
      <div className="hero-video__scrim" aria-hidden="true" />

      {/* Hero content (heading, CTA) sits above the scrim */}
      <div className="hero-video__content">{children}</div>
    </div>
  )
}
