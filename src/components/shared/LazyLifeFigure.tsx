'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import type { LifeFigureProps } from './LifeFigure'
import { useInView } from '@/lib/use-in-view'

/* LifeFigure pulls in three.js + R3F (~230KB gz) and compiles shaders on
 * mount. When it isn't the first thing on screen (home §01), don't fetch or
 * boot any of that until (a) the page has finished loading and gone idle,
 * and (b) the reader has scrolled within range. Keeps it off the critical
 * path for the hero's first paint and interactivity. */
const LifeFigure = dynamic(() => import('./LifeFigure'), { ssr: false })

function useAfterIdle(): boolean {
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

export default function LazyLifeFigure(props: LifeFigureProps) {
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '200px' })
  const idle = useAfterIdle()
  return (
    <div ref={ref} style={{ width: '100%', height: '100%' }}>
      {inView && idle && <LifeFigure {...props} />}
    </div>
  )
}
