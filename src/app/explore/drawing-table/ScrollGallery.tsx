'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Watches every element marked with `data-animate` inside the wrapper and
 * adds the `in-view` class when it crosses into the viewport. One root
 * observer covers the whole gallery — animation classes themselves live
 * in the CSS module so this stays a thin behavioural layer.
 */
export default function ScrollGallery({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const targets = root.querySelectorAll<HTMLElement>('[data-animate]')

    if (reduced) {
      // Skip the animation choreography; just reveal everything in place.
      targets.forEach((el) => el.classList.add('in-view'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
            io.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
    )

    targets.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return <div ref={rootRef}>{children}</div>
}
