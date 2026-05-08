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

interface UseFaceAnimationOptions {
  containerRef: React.RefObject<HTMLDivElement | null>
  heroRef?: React.RefObject<HTMLElement | null>
  onStaggerStep?: (index: number) => void
  reducedMotion: boolean
  /**
   * When false, triggerFlip just swaps the colour scheme without animating
   * the mirror flip. The `isFlipped` state is kept in sync with reality
   * (always false) so eye tracking stays correct.
   */
  flipEnabled?: boolean
}

export function useFaceAnimation({
  containerRef,
  heroRef,
  onStaggerStep,
  reducedMotion,
  flipEnabled = true,
}: UseFaceAnimationOptions) {
  const isAnimatingRef = useRef(false)
  const isFlippedRef = useRef(false)
  const colourIndexRef = useRef(0)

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
  const triggerFlip = contextSafe((targetIndex?: number) => {
    if (isAnimatingRef.current) return
    isAnimatingRef.current = true

    const container = containerRef.current
    if (!container) return

    const nextIndex = targetIndex ?? getNextSchemeIndex(colourIndexRef.current)
    const nextScheme = COLOUR_SCHEMES[nextIndex]
    const targetScaleX = isFlippedRef.current ? 1 : -1

    // SVG viewBox centre — all groups must flip around this shared origin
    const svgOrigin = '222.625 217.095'

    if (reducedMotion) {
      if (flipEnabled) {
        FLIP_GROUP_ORDER.forEach((groupClass) => {
          const group = container.querySelector(`.${CSS.escape(groupClass)}`)
          if (group) {
            gsap.set(group, { scaleX: targetScaleX, svgOrigin })
          }
        })
        isFlippedRef.current = !isFlippedRef.current
      }
      applyColourScheme(nextScheme)
      colourIndexRef.current = nextIndex
      isAnimatingRef.current = false
      return
    }

    if (!flipEnabled) {
      // Skip the mirror animation but still apply the new palette so
      // swatch / mood-preset clicks still register visually.
      applyColourScheme(nextScheme)
      colourIndexRef.current = nextIndex
      isAnimatingRef.current = false
      return
    }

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
            onStaggerStep?.(i)
          },
        },
        i * 0.1,
      )
    })

    tl.call(
      () => applyColourScheme(nextScheme),
      [],
      (FLIP_GROUP_ORDER.length * 0.1) / 2,
    )
  })

  return {
    triggerFlip,
    getColourIndex: () => colourIndexRef.current,
    getIsFlipped: () => isFlippedRef.current,
  }
}
