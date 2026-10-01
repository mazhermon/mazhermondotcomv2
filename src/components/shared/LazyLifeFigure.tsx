'use client'

import dynamic from 'next/dynamic'
import type { LifeFigureProps } from './LifeFigure'
import { useInView } from '@/lib/use-in-view'
import { useAfterIdle } from '@/lib/use-after-idle'

/* LifeFigure pulls in three.js + R3F (~230KB gz) and compiles shaders on
 * mount. When it isn't the first thing on screen (home §01), don't fetch or
 * boot any of that until (a) the page has finished loading and gone idle,
 * and (b) the reader has scrolled within range. Keeps it off the critical
 * path for the hero's first paint and interactivity. */
const LifeFigure = dynamic(() => import('./LifeFigure'), { ssr: false })

export default function LazyLifeFigure(props: LifeFigureProps) {
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '200px' })
  const idle = useAfterIdle()
  return (
    <div ref={ref} style={{ width: '100%', height: '100%' }}>
      {inView && idle && <LifeFigure {...props} />}
    </div>
  )
}
