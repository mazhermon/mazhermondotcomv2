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

export function useMoodAnimation({
  containerRef,
  mood,
  reducedMotion,
}: UseMoodAnimationOptions) {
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

      const mouth = container.querySelector('.rest_mouth_default')
      const isSad = mood === 'sad'
      // Sad flips the resting mouth upside down in place — the part-smile
      // becomes a frown without moving. scaleY around the path's own
      // bounding-box centre keeps it visually where it is.
      const mouthScaleY = isSad ? -1 : 1

      // Reposition tweens (brows shifting position): slower + bounce.
      // Mouth flip tween: keep the snappy 0.15s power2.
      const REPOSITION_DURATION = 0.3
      const REPOSITION_EASE = 'back.out(1.6)'
      const SWAP_DURATION = 0.15
      const SWAP_EASE = 'power2.out'

      if (reducedMotion) {
        if (browGroup) gsap.set(browGroup, { y: t.browGroupTranslateY })
        leftPaths.forEach((el) =>
          gsap.set(el, {
            rotation: t.left.rotate,
            y: t.left.translateY,
            transformOrigin: '50% 50%',
          }),
        )
        rightPaths.forEach((el) =>
          gsap.set(el, {
            rotation: t.right.rotate,
            y: t.right.translateY,
            transformOrigin: '50% 50%',
          }),
        )
        if (mouth)
          gsap.set(mouth, { scaleY: mouthScaleY, transformOrigin: '50% 50%' })
      } else {
        if (browGroup) {
          gsap.to(browGroup, {
            y: t.browGroupTranslateY,
            duration: REPOSITION_DURATION,
            ease: REPOSITION_EASE,
          })
        }
        leftPaths.forEach((el) =>
          gsap.to(el, {
            rotation: t.left.rotate,
            y: t.left.translateY,
            transformOrigin: '50% 50%',
            duration: REPOSITION_DURATION,
            ease: REPOSITION_EASE,
          }),
        )
        rightPaths.forEach((el) =>
          gsap.to(el, {
            rotation: t.right.rotate,
            y: t.right.translateY,
            transformOrigin: '50% 50%',
            duration: REPOSITION_DURATION,
            ease: REPOSITION_EASE,
          }),
        )
        if (mouth) {
          gsap.to(mouth, {
            scaleY: mouthScaleY,
            transformOrigin: '50% 50%',
            duration: SWAP_DURATION,
            ease: SWAP_EASE,
          })
        }
      }
    },
    { scope: containerRef, dependencies: [mood, reducedMotion] },
  )
}
