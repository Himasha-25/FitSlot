import { useEffect, useState } from 'react'

/** Returns the current Date, refreshed every `intervalMs` (default 60 s).
 *  Pauses while the tab is hidden; refreshes immediately on visibility. */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    function tick() {
      const next = new Date()
      setNow((prev) => {
        // Only update when the minute actually changes
        if (
          next.getMinutes() !== prev.getMinutes() ||
          next.getHours()   !== prev.getHours()   ||
          next.getDate()    !== prev.getDate()
        ) {
          return next
        }
        return prev
      })
    }

    let id: ReturnType<typeof setInterval> | null = null

    function start() {
      if (id !== null) return
      id = setInterval(tick, intervalMs)
    }
    function stop() {
      if (id !== null) {
        clearInterval(id)
        id = null
      }
    }

    function onVisibility() {
      if (document.visibilityState === 'hidden') {
        stop()
      } else {
        tick()   // refresh immediately on tab focus
        start()
      }
    }

    if (document.visibilityState !== 'hidden') start()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [intervalMs])

  return now
}
