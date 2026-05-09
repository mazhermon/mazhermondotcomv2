'use client'

import { useRef, useCallback } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { COLOUR_SCHEMES, getNextSchemeIndex } from './colour-schemes'
import type { ColourScheme } from '@/lib/types'

gsap.registerPlugin(useGSAP)

const FLIP_GROUP_ORDER = [
  'hair',
  'head_base',
  'rest_mouth',
  'rest_brows',
  'smile_brows',
  'rest_face',
  'smile_face',
  'smile_eyes_bg',
  'smile_eye-pupils',
  'smile_eyes',
  'glasses',
]

/**
 * Per-flip voicing — successive cheek clicks rotate through these so the
 * sound + timing feel doesn't repeat. `noteOffset` shifts the starting
 * scale degree. `staggerScale` multiplies the base 0.1s stagger per group.
 */
interface FlipVoicing {
  noteOffset: number
  staggerScale: number
}

const FLIP_VOICINGS: FlipVoicing[] = [
  { noteOffset: 0, staggerScale: 1.0 },
  { noteOffset: 2, staggerScale: 0.85 },
  { noteOffset: 4, staggerScale: 1.18 },
  { noteOffset: 1, staggerScale: 0.92 },
  { noteOffset: 3, staggerScale: 1.08 },
]

interface UseFaceAnimationOptions {
  containerRef: React.RefObject<HTMLDivElement | null>
  heroRef?: React.RefObject<HTMLElement | null>
  onStaggerStep?: (index: number) => void
  reducedMotion: boolean
}

interface TriggerFlipOptions {
  /** Skip the visual mirror flip — just swap the colour scheme. */
  instant?: boolean
}

export function useFaceAnimation({
  containerRef,
  heroRef,
  onStaggerStep,
  reducedMotion,
}: UseFaceAnimationOptions) {
  const isAnimatingRef = useRef(false)
  const isFlippedRef = useRef(false)
  const colourIndexRef = useRef(0)
  const voicingRef = useRef(0)

  const { contextSafe } = useGSAP({ scope: containerRef })

  const applyColourScheme = useCallback(
    (scheme: ColourScheme) => {
      const el = containerRef.current
      if (!el) return

      el.style.setProperty('--face-skin', scheme.skin)
      el.style.setProperty('--face-shirt', scheme.shirt)
      el.style.setProperty('--face-shadow-1', scheme.shadow[0])
      el.style.setProperty('--face-shadow-2', scheme.shadow[1])
      el.style.setProperty('--face-shadow-3', scheme.shadow[2])
      el.style.setProperty('--face-dark-1', scheme.dark[0])
      el.style.setProperty('--face-dark-2', scheme.dark[1])
      el.style.setProperty('--face-highlight-1', scheme.highlight[0])
      el.style.setProperty('--face-highlight-2', scheme.highlight[1])
      el.style.setProperty('--face-feature', scheme.feature)

      const hero = heroRef?.current
      if (hero) {
        hero.style.setProperty('--hero-bg', scheme.background)
      }
    },
    [containerRef, heroRef],
  )

  // contextSafe wraps an event handler, not render-time code — refs are only read on invocation
  // eslint-disable-next-line react-hooks/refs
  const triggerFlip = contextSafe((targetIndex?: number, options?: TriggerFlipOptions) => {
    if (isAnimatingRef.current) return
    isAnimatingRef.current = true

    const container = containerRef.current
    if (!container) return

    const nextIndex = targetIndex ?? getNextSchemeIndex(colourIndexRef.current)
    const nextScheme = COLOUR_SCHEMES[nextIndex]
    const targetScaleX = isFlippedRef.current ? 1 : -1
    const instant = options?.instant ?? false

    // SVG viewBox centre — all groups must flip around this shared origin
    const svgOrigin = '222.625 217.095'

    if (instant) {
      // Mood-preset path: change palette only, no mirror animation, no notes.
      applyColourScheme(nextScheme)
      colourIndexRef.current = nextIndex
      isAnimatingRef.current = false
      return
    }

    if (reducedMotion) {
      FLIP_GROUP_ORDER.forEach((groupClass) => {
        const group = container.querySelector(`.${CSS.escape(groupClass)}`)
        if (group) {
          gsap.set(group, { scaleX: targetScaleX, svgOrigin })
        }
      })
      isFlippedRef.current = !isFlippedRef.current
      applyColourScheme(nextScheme)
      colourIndexRef.current = nextIndex
      isAnimatingRef.current = false
      return
    }

    // Pick this flip's voicing and rotate the index forward — successive
    // cheek clicks step through the voicing list so timing and notes vary.
    const voicing = FLIP_VOICINGS[voicingRef.current % FLIP_VOICINGS.length]
    voicingRef.current += 1
    const stride = 0.1 * voicing.staggerScale

    const tl = gsap.timeline({
      onComplete: () => {
        isFlippedRef.current = !isFlippedRef.current
        colourIndexRef.current = nextIndex
        isAnimatingRef.current = false
      },
    })

    FLIP_GROUP_ORDER.forEach((groupClass, i) => {
      const group = container.querySelector(`.${CSS.escape(groupClass)}`)
      if (!group) return

      tl.to(
        group,
        {
          scaleX: targetScaleX,
          svgOrigin,
          duration: 0.2,
          ease: 'power2.inOut',
          onStart: () => {
            onStaggerStep?.(i + voicing.noteOffset)
          },
        },
        i * stride,
      )
    })

    tl.call(
      () => applyColourScheme(nextScheme),
      [],
      (FLIP_GROUP_ORDER.length * stride) / 2,
    )
  })

  return {
    triggerFlip,
    getColourIndex: () => colourIndexRef.current,
    getIsFlipped: () => isFlippedRef.current,
  }
}
