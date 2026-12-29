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

export function HeroVideo({ sources, poster, children }: HeroVideoProps) {
  const base = import.meta.env.BASE_URL

  // Compute autoplay eligibility once at render time.
  // All window checks are safe here — this runs only in the browser.
  const autoplay =
    typeof window !== 'undefined' &&
    shouldAutoplayVideo({
      prefersReducedMotion:
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      ...getConnectionInfo(),
      isNarrowScreen: window.innerWidth < 576,
    })

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [usePoster, setUsePoster] = useState(!autoplay)

  useEffect(() => {
    if (!autoplay) return

    const video = videoRef.current
    if (!video) return

    let active = true
    // Track whether we should be playing (user hasn't caused a policy block)
    let shouldPlay = true

    const tryPlay = () => {
      if (!active || !shouldPlay) return
      video.play().catch((err: unknown) => {
        if (!active) return
        // AbortError = interrupted by pause(), not a policy block — ignore
        if (err instanceof DOMException && err.name === 'AbortError') return
        // Any other error (NotAllowedError, NotSupportedError) = fall back to poster
        shouldPlay = false
        setUsePoster(true)
      })
    }

    // Pause when tab hidden, resume when visible
    const handleVisibility = () => {
      if (!active) return
      if (document.visibilityState === 'hidden') {
        video.pause()
      } else {
        tryPlay()
      }
    }

    // Pause when scrolled off-screen, resume when back in view
    const observer = new IntersectionObserver(
      (entries) => {
        if (!active) return
        if (entries[0].isIntersecting) {
          tryPlay()
        } else {
          video.pause()
        }
      },
      { threshold: 0 },
    )

    tryPlay()
    document.addEventListener('visibilitychange', handleVisibility)
    observer.observe(video)

    return () => {
      active = false
      document.removeEventListener('visibilitychange', handleVisibility)
      observer.disconnect()
    }
  }, [autoplay])

  const posterUrl = `${base}${poster.replace(/^\//, '')}`

  return (
    <div className="hero-video">
      {usePoster ? (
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

      <div className="hero-video__scrim" aria-hidden="true" />
      <div className="hero-video__content">{children}</div>
    </div>
  )
}
