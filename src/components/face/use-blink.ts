import { useEffect } from 'react'
import gsap from 'gsap'

/* The face blinks every few seconds, sometimes twice. Each eye has a lid
 * (a copy of the eye-white shape, filled in the skin colour) that drops
 * from the top of the eye and lifts again. Lids scale from the top of each
 * eye, via svgOrigin (see the GSAP SVG gotcha: CSS transform-origin is
 * overridden on SVG). Off with reduced motion. */

const LID_ORIGINS = ['172.7 155.8', '250.3 154.3'] as const
const MIN_GAP_MS = 2500
const MAX_GAP_MS = 6000

export function useBlink({
  containerRef,
  reducedMotion,
}: {
  containerRef: React.RefObject<HTMLElement | null>
  reducedMotion: boolean
}) {
  useEffect(() => {
    const container = containerRef.current
    if (!container || reducedMotion) return
    const lids = Array.from(container.querySelectorAll('.blink_lid'))
    if (lids.length === 0) return
    lids.forEach((lid, i) =>
      gsap.set(lid, { scaleY: 0, svgOrigin: LID_ORIGINS[i] }),
    )

    let timer = 0
    const blink = () => {
      const twice = Math.random() < 0.2
      const tl = gsap.timeline()
      for (let n = 0; n < (twice ? 2 : 1); n++) {
        tl.to(lids, { scaleY: 1, duration: 0.07, ease: 'power2.in' })
        tl.to(lids, { scaleY: 0, duration: 0.12, ease: 'power2.out' })
      }
      schedule()
    }
    const schedule = () => {
      const gap = MIN_GAP_MS + Math.random() * (MAX_GAP_MS - MIN_GAP_MS)
      timer = window.setTimeout(blink, gap)
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [containerRef, reducedMotion])
}
