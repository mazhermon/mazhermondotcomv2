'use client'

import { useRef, useCallback } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { COLOUR_SCHEMES, getNextSchemeIndex } from './colour-schemes'
import type { ColourScheme } from '@/lib/types'

gsap.registerPlugin(useGSAP)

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
    vars: (s) => ({
      '--face-shadow-1': s.shadow[0],
      '--face-shadow-3': s.shadow[2],
    }),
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
  reducedMotion: boolean
}

interface TriggerSchemeOptions {
  /** Hard-set the palette without any pop animation. Used on mount. */
  snap?: boolean
}

export function useFaceAnimation({
  containerRef,
  heroRef,
  reducedMotion,
}: UseFaceAnimationOptions) {
  const isAnimatingRef = useRef(false)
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
        const heroBg =
          hero.style.getPropertyValue('--hero-bg').trim() ||
          heroCs.getPropertyValue('--hero-bg').trim()
        if (heroBg) hero.style.setProperty('--hero-bg', heroBg)
        tl.to(
          hero,
          {
            '--hero-bg': scheme.background,
            duration: tweenDur,
            ease: 'power2.inOut',
          },
          0,
        )
      }

      return STAGGER_GROUPS.length * stride + tweenDur
    },
    [containerRef, heroRef],
  )

  // contextSafe wraps an event handler, not render-time code — refs are only read on invocation
  const triggerFlip = contextSafe(
    // eslint-disable-next-line react-hooks/refs
    (targetIndex?: number, options?: TriggerSchemeOptions) => {
      if (isAnimatingRef.current) return
      isAnimatingRef.current = true

      const nextIndex =
        targetIndex ?? getNextSchemeIndex(colourIndexRef.current)
      const nextScheme = COLOUR_SCHEMES[nextIndex]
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
    },
  )

  return {
    triggerFlip,
    getColourIndex: () => colourIndexRef.current,
  }
}
