import { useEffect, useRef, useState } from 'react'

interface UseInViewOptions {
  /** Preload margin — load before the element is fully on screen. */
  rootMargin?: string
  /** Disconnect after first intersection (default true). */
  once?: boolean
}

/**
 * Attach the returned ref to an element; `inView` flips true when the element
 * enters (or comes within `rootMargin` of) the viewport. SSR-safe: when
 * IntersectionObserver is unavailable it reports in-view immediately so the
 * content still loads.
 */
export function useInView<T extends Element>(
  options: UseInViewOptions = {},
): [React.RefObject<T | null>, boolean] {
  const { rootMargin = '200px', once = true } = options
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      // Deferred so we never setState synchronously inside the effect.
      queueMicrotask(() => setInView(true))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true)
            if (once) io.disconnect()
          } else if (!once) {
            setInView(false)
          }
        }
      },
      { rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [rootMargin, once])

  return [ref, inView]
}
