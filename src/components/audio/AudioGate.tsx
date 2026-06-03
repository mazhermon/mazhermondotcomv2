'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

/* ── Audio gate ─────────────────────────────────────────────
   One central gate decides whether sound is allowed right now.
   Two conditions must hold:
     1. The user has globally enabled audio (master switch in nav)
     2. The component asking for sound is in a section currently
        in the viewport (avoids competing audio engines)

   Components consume the gate via `useSectionAudio(id)` which
   registers an IntersectionObserver on the host element and
   gives back `gate(fn)` — a wrapper that no-ops when sound is
   not currently allowed for that section.                       */

interface SectionState {
  visible: boolean
  /** Fraction of the section that is intersecting the viewport. */
  ratio: number
}

interface AudioGateValue {
  enabled: boolean
  setEnabled: (next: boolean) => void
  /** Section currently "in focus" — highest viewport intersection ratio. */
  activeSectionId: string | null
  registerSection: (
    id: string,
    el: Element | null,
  ) => () => void
  /** Whether a given section can produce audio right now. */
  canPlay: (sectionId: string) => boolean
  /** Convenience for the mute toggle button. */
  toggle: () => void
}

const AudioGateContext = createContext<AudioGateValue | null>(null)

interface AudioGateProviderProps {
  children: ReactNode
  /** Start state for the global enable switch. Default `false` so
   *  the first interaction is an explicit opt-in. */
  initialEnabled?: boolean
}

export function AudioGateProvider({
  children,
  initialEnabled = false,
}: AudioGateProviderProps) {
  const [enabled, setEnabled] = useState(initialEnabled)
  const [sections, setSections] = useState<Map<string, SectionState>>(
    () => new Map(),
  )
  const observersRef = useRef<Map<string, IntersectionObserver>>(new Map())

  const registerSection = useCallback(
    (id: string, el: Element | null) => {
      if (!el) return () => undefined
      // Tear down any prior observer for this id (re-registration is fine).
      observersRef.current.get(id)?.disconnect()

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            setSections((prev) => {
              const next = new Map(prev)
              next.set(id, {
                visible: entry.isIntersecting,
                ratio: entry.intersectionRatio,
              })
              return next
            })
          }
        },
        {
          threshold: [0, 0.25, 0.5, 0.75, 1],
          // 30% from top, 30% from bottom — so a section in the centre of
          // the viewport scores highest.
          rootMargin: '-25% 0px -25% 0px',
        },
      )
      observer.observe(el)
      observersRef.current.set(id, observer)

      return () => {
        observer.disconnect()
        observersRef.current.delete(id)
        setSections((prev) => {
          const next = new Map(prev)
          next.delete(id)
          return next
        })
      }
    },
    [],
  )

  /* The currently-active section is whichever has the highest
   * intersection ratio. Ties are broken by registration order. */
  const activeSectionId = useMemo(() => {
    let best: { id: string; ratio: number } | null = null
    for (const [id, state] of sections) {
      if (!state.visible) continue
      if (!best || state.ratio > best.ratio) best = { id, ratio: state.ratio }
    }
    return best?.id ?? null
  }, [sections])

  const canPlay = useCallback(
    (sectionId: string) => enabled && sectionId === activeSectionId,
    [enabled, activeSectionId],
  )

  const toggle = useCallback(() => setEnabled((v) => !v), [])

  // Clean up observers on unmount.
  useEffect(() => {
    const observersAtMount = observersRef.current
    return () => {
      observersAtMount.forEach((o) => o.disconnect())
      observersAtMount.clear()
    }
  }, [])

  const value = useMemo<AudioGateValue>(
    () => ({
      enabled,
      setEnabled,
      activeSectionId,
      registerSection,
      canPlay,
      toggle,
    }),
    [enabled, activeSectionId, registerSection, canPlay, toggle],
  )

  return (
    <AudioGateContext.Provider value={value}>
      {children}
    </AudioGateContext.Provider>
  )
}

export function useAudioGate(): AudioGateValue {
  const ctx = useContext(AudioGateContext)
  if (!ctx) {
    throw new Error('useAudioGate must be used inside <AudioGateProvider>')
  }
  return ctx
}

/* ── useSectionAudio ─────────────────────────────────────────
 * Register a DOM element as an audio section. The returned
 * `gate(fn)` runs `fn` only if the section is currently the
 * active one *and* global audio is enabled.
 *
 *   const ref = useRef(null)
 *   const { gate } = useSectionAudio('music', ref)
 *   <section ref={ref}> … <button onClick={() => gate(() => synth.play())} />
 */
export function useSectionAudio(
  sectionId: string,
  ref: React.RefObject<Element | null>,
) {
  const gateCtx = useAudioGate()
  const { registerSection, canPlay } = gateCtx

  useEffect(() => {
    return registerSection(sectionId, ref.current)
  }, [sectionId, registerSection, ref])

  // Stable callback that consults the latest gate state on every call.
  const canPlayRef = useRef(canPlay)
  useEffect(() => {
    canPlayRef.current = canPlay
  }, [canPlay])

  const gate = useCallback(
    <T extends (...args: never[]) => unknown>(fn: T): T => {
      // Return a stand-in with the same signature; runs `fn` only when
      // the section is audible.
      const wrapped = ((...args: never[]) => {
        if (!canPlayRef.current(sectionId)) return
        return fn(...args)
      }) as T
      return wrapped
    },
    [sectionId],
  )

  return {
    gate,
    isAudible: canPlay(sectionId),
    enabled: gateCtx.enabled,
    activeSectionId: gateCtx.activeSectionId,
  }
}
