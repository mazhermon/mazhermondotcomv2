'use client'

import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { MOOD_TRANSFORMS } from './moods'
import type { RefObject } from 'react'
import type { Mood } from '@/lib/types'

gsap.registerPlugin(useGSAP)

interface UseMoodAnimationOptions {
  containerRef: RefObject<HTMLDivElement | null>
  mood: Mood
  reducedMotion: boolean
}

export function useMoodAnimation({ containerRef, mood, reducedMotion }: UseMoodAnimationOptions) {
  useGSAP(
    () => {
      const container = containerRef.current
      if (!container) return

      const t = MOOD_TRANSFORMS[mood].brows
      const browGroup = container.querySelector('.rest_brows')

      // Use transformOrigin (not svgOrigin) — rotates each path around its own bounding-box centre,
      // not the shared SVG viewBox centre used by the flip animation.
      // Selectors: rest_brows has 4 path children — child 1 & 3 are left brow, 2 & 4 are right brow
      const leftPaths = container.querySelectorAll(
        '.rest_brows path:nth-child(1), .rest_brows path:nth-child(3)',
      )
      const rightPaths = container.querySelectorAll(
        '.rest_brows path:nth-child(2), .rest_brows path:nth-child(4)',
      )

      const defaultMouth = container.querySelector('.rest_mouth_default')
      const frownMouth = container.querySelector('.rest_mouth_frown')
      const isSad = mood === 'sad'

      if (reducedMotion) {
        if (browGroup) gsap.set(browGroup, { y: t.browGroupTranslateY })
        leftPaths.forEach((el) =>
          gsap.set(el, { rotation: t.left.rotate, y: t.left.translateY, transformOrigin: '50% 50%' }),
        )
        rightPaths.forEach((el) =>
          gsap.set(el, { rotation: t.right.rotate, y: t.right.translateY, transformOrigin: '50% 50%' }),
        )
        if (defaultMouth) gsap.set(defaultMouth, { opacity: isSad ? 0 : 1 })
        if (frownMouth) gsap.set(frownMouth, { opacity: isSad ? 1 : 0 })
      } else {
        if (browGroup) gsap.to(browGroup, { y: t.browGroupTranslateY, duration: 0.15, ease: 'power2.out' })
        leftPaths.forEach((el) =>
          gsap.to(el, {
            rotation: t.left.rotate,
            y: t.left.translateY,
            transformOrigin: '50% 50%',
            duration: 0.15,
            ease: 'power2.out',
          }),
        )
        rightPaths.forEach((el) =>
          gsap.to(el, {
            rotation: t.right.rotate,
            y: t.right.translateY,
            transformOrigin: '50% 50%',
            duration: 0.15,
            ease: 'power2.out',
          }),
        )
        if (defaultMouth) gsap.to(defaultMouth, { opacity: isSad ? 0 : 1, duration: 0.15, ease: 'power2.out' })
        if (frownMouth) gsap.to(frownMouth, { opacity: isSad ? 1 : 0, duration: 0.15, ease: 'power2.out' })
      }
    },
    { scope: containerRef, dependencies: [mood, reducedMotion] },
  )
}
