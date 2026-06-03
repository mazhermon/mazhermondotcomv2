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

/* Palette stagger groups — each step pops one face group and tweens a
 * slice of the palette CSS variables. Mood-preset path uses this sequence
 * so the recolour reads as a ripple of "pops" rather than a snap. */
const STAGGER_GROUPS: {
  group: string
  vars: (s: ColourScheme) => Record<string, string>
}[] = [
  {
    group: 'head_base',
    vars: (s) => ({ '--face-skin': s.skin, '--face-shadow-2': s.shadow[1] }),
  },
  {
    group: 'rest_face',
    vars: (s) => ({ '--face-shadow-1': s.shadow[0], '--face-shadow-3': s.shadow[2] }),
  },
  {
    group: 'hair',
    vars: (s) => ({ '--face-dark-1': s.dark[0], '--face-dark-2': s.dark[1] }),
  },
  {
    group: 'rest_brows',
    vars: (s) => ({ '--face-shirt': s.shirt }),
  },
  {
    group: 'glasses',
    vars: (s) => ({
      '--face-feature': s.feature,
      '--face-highlight-1': s.highlight[0],
      '--face-highlight-2': s.highlight[1],
    }),
  },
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
  /** Hard-set the palette without any pop animation. Used on mount so the
   *  first paint already shows the mood-correct colours. */
  snap?: boolean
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

  const applyColourSchemeAnimated = useCallback(
    (scheme: ColourScheme): number => {
      const el = containerRef.current
      if (!el) return 0
      const stride = 0.06
      const popDur = 0.18
      const tweenDur = 0.32

      // Prime each CSS variable inline so gsap has a starting value to
      // interpolate from. We read the computed value first; if it falls back
      // to the SVG defaults, we still want it set inline before animating.
      const currentVars: Array<[string, string]> = [
        ['--face-skin', scheme.skin],
        ['--face-shirt', scheme.shirt],
        ['--face-shadow-1', scheme.shadow[0]],
        ['--face-shadow-2', scheme.shadow[1]],
        ['--face-shadow-3', scheme.shadow[2]],
        ['--face-dark-1', scheme.dark[0]],
        ['--face-dark-2', scheme.dark[1]],
        ['--face-highlight-1', scheme.highlight[0]],
        ['--face-highlight-2', scheme.highlight[1]],
        ['--face-feature', scheme.feature],
      ]
      const cs = getComputedStyle(el)
      currentVars.forEach(([name]) => {
        const inline = el.style.getPropertyValue(name).trim()
        if (!inline) {
          const computed = cs.getPropertyValue(name).trim()
          if (computed) el.style.setProperty(name, computed)
        }
      })

      const tl = gsap.timeline()
      STAGGER_GROUPS.forEach(({ group, vars }, i) => {
        const t = i * stride
        const groupEl = el.querySelector(`.${CSS.escape(group)}`)
        if (groupEl) {
          tl.to(
            groupEl,
            {
              scale: 1.06,
              duration: popDur * 0.45,
              ease: 'power2.out',
              transformOrigin: '50% 50%',
            },
            t,
          )
          tl.to(
            groupEl,
            {
              scale: 1,
              duration: popDur * 0.55,
              ease: 'back.out(2.2)',
              transformOrigin: '50% 50%',
            },
            t + popDur * 0.45,
          )
        }
        tl.to(
          el,
          { ...vars(scheme), duration: tweenDur, ease: 'power2.inOut' },
          t,
        )
      })

      // Hero background — fade alongside the first group
      const hero = heroRef?.current
      if (hero) {
        const heroCs = getComputedStyle(hero)
        const heroBg = hero.style.getPropertyValue('--hero-bg').trim() || heroCs.getPropertyValue('--hero-bg').trim()
        if (heroBg) hero.style.setProperty('--hero-bg', heroBg)
        tl.to(hero, { '--hero-bg': scheme.background, duration: tweenDur, ease: 'power2.inOut' }, 0)
      }

      return STAGGER_GROUPS.length * stride + tweenDur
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
      // Mood-preset path: staggered palette swap with brief per-group pop.
      // No mirror animation, no notes. Reduced-motion and `snap` both
      // skip the pop and just hard-apply the palette.
      const snap = options?.snap ?? false
      if (reducedMotion || snap) {
        applyColourScheme(nextScheme)
        colourIndexRef.current = nextIndex
        isAnimatingRef.current = false
        return 0
      }
      const totalDur = applyColourSchemeAnimated(nextScheme)
      colourIndexRef.current = nextIndex
      gsap.delayedCall(totalDur, () => {
        isAnimatingRef.current = false
      })
      return totalDur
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
