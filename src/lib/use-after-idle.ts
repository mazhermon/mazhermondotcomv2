import { useEffect, useState } from 'react'

/**
 * Flips true once the page has finished loading and the browser reports an
 * idle period — for work that should never compete with first paint or
 * hydration (heavy chunks, WebGL, background preloads).
 */
export function useAfterIdle(): boolean {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    let cancelled = false
    let idleId: number | undefined
    let timeoutId: ReturnType<typeof setTimeout> | undefined
    const ready = () => {
      if (!cancelled) setIdle(true)
    }
    const schedule = () => {
      if ('requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(ready, { timeout: 2500 })
      } else {
        timeoutId = setTimeout(ready, 1200)
      }
    }
    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener('load', schedule)
      if (idleId !== undefined) window.cancelIdleCallback(idleId)
      if (timeoutId !== undefined) clearTimeout(timeoutId)
    }
  }, [])
  return idle
}
