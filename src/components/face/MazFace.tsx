'use client'

import {
  useRef,
  useState,
  useCallback,
  useEffect,
  useSyncExternalStore,
  useMemo,
} from 'react'
import gsap from 'gsap'
import styles from './MazFace.module.css'
import type { Mood, FaceRegion } from '@/lib/types'
import { getRegionFromTarget } from './face-regions'
import { getNextMood, MOOD_LABEL, MOOD_TRANSFORMS } from './moods'
import { useFaceAnimation } from './use-face-animation'
import { useMouseTracking } from './use-mouse-tracking'

const MOOD_EYE_HOLD_MS = 2500

// The pupils are drawn a little toward the nose, so looking straight ahead
// they'd read as cross-eyed. These move each pupil to the middle of its eye
// white for each eye shape (measured from the clip paths' centres).
const PUPIL_REST = {
  Smile: { left: { x: 2, y: -1 }, right: { x: 2.5, y: -0.5 } },
  Rest: { left: { x: 1.8, y: -0.9 }, right: { x: 4, y: -3 } },
} as const

// The pupils' drawn centres, less the 3px, 1px shift the face's CSS gives
// every smile_ group, so the eyes aim from where they appear on screen.
const PUPIL_CENTRE = {
  left: { x: 172.25 - 3, y: 169.19 - 1 },
  right: { x: 248.25 - 3, y: 168.19 - 1 },
} as const
import { useMoodAnimation } from './use-mood-animation'
import { useBlink } from './use-blink'

interface MazFaceProps {
  heroRef?: React.RefObject<HTMLElement | null>
  mood: Mood
  colourIndex: number
  onMoodChange: (nextMood: Mood) => void
  playNote: (index: number) => void
}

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

export default function MazFace({
  heroRef,
  mood,
  colourIndex,
  onMoodChange,
  playNote,
}: MazFaceProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  // Which eye whites show: the smile set when happy, the rest set otherwise.
  const eyeShape = mood === 'happy' ? 'Smile' : 'Rest'
  const svgRef = useRef<SVGSVGElement>(null)
  const hoveredGroupRef = useRef<Element | null>(null)

  const [hasInteracted, setHasInteracted] = useState(false)

  // Reduced motion detection via useSyncExternalStore
  const reducedMotion = useSyncExternalStore(
    (callback) => {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
      mql.addEventListener('change', callback)
      return () => mql.removeEventListener('change', callback)
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  )

  const { triggerFlip } = useFaceAnimation({
    containerRef,
    heroRef,
    reducedMotion,
  })

  // Snap into the mood-correct palette on mount; animate on subsequent changes.
  // appliedRef guards against strict-mode double-fire on the mount effect.
  const appliedRef = useRef<number | null>(null)
  useEffect(() => {
    if (appliedRef.current === null) {
      appliedRef.current = colourIndex
      triggerFlip(colourIndex, { snap: true })
      return
    }
    if (appliedRef.current === colourIndex) return
    appliedRef.current = colourIndex
    triggerFlip(colourIndex)
    setHasInteracted(true)
  }, [colourIndex]) // eslint-disable-line react-hooks/exhaustive-deps

  const pupilRest = PUPIL_REST[eyeShape]
  const eyeCentres = useMemo(
    () => ({
      left: {
        x: PUPIL_CENTRE.left.x + pupilRest.left.x,
        y: PUPIL_CENTRE.left.y + pupilRest.left.y,
      },
      right: {
        x: PUPIL_CENTRE.right.x + pupilRest.right.x,
        y: PUPIL_CENTRE.right.y + pupilRest.right.y,
      },
    }),
    [pupilRest],
  )
  const { leftPupilRef, rightPupilRef, lockPupils } = useMouseTracking({
    svgRef,
    leftEyeCentre: eyeCentres.left,
    rightEyeCentre: eyeCentres.right,
    leftRest: pupilRest.left,
    rightRest: pupilRest.right,
    rangeX: 6,
    rangeY: 3,
    softness: 60,
    enabled: !reducedMotion,
  })

  useMoodAnimation({ containerRef, mood, reducedMotion })
  useBlink({ containerRef, reducedMotion })

  // When the mood changes, its expression holds the eyes for a moment (a
  // sad look down, a thinking look up), then they go back to the pointer.
  const eyeLockMountedRef = useRef(false)
  useEffect(() => {
    if (!eyeLockMountedRef.current) {
      eyeLockMountedRef.current = true
      return
    }
    const { pupils } = MOOD_TRANSFORMS[mood]
    lockPupils(pupils.translateX, pupils.translateY, MOOD_EYE_HOLD_MS)
  }, [mood, lockPupils])

  // Announce accessibility changes
  const announce = useCallback((message: string) => {
    const el = document.getElementById('face-announcer')
    if (el) el.textContent = message
  }, [])

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const target = e.target as Element
      const match = FLIP_GROUP_ORDER.map((cls, i) => ({ cls, i })).find(
        ({ cls }) => target.closest(`.${CSS.escape(cls)}`),
      )
      if (!match) return

      playNote(match.i)

      const groupEl = target.closest(`.${CSS.escape(match.cls)}`)!
      if (reducedMotion) {
        ;(groupEl as SVGElement).style.opacity = '0.7'
      } else {
        gsap.to(groupEl, { opacity: 0.7, duration: 0.1 })
      }
      hoveredGroupRef.current = groupEl
    },
    [playNote, reducedMotion],
  )

  const handleMouseLeave = useCallback(() => {
    const el = hoveredGroupRef.current
    if (!el) return
    if (reducedMotion) {
      ;(el as SVGElement).style.opacity = '1'
    } else {
      gsap.to(el, { opacity: 1, duration: 0.15 })
    }
    hoveredGroupRef.current = null
    // hoveredGroupRef intentionally omitted from deps — ref identity is stable across renders
  }, [reducedMotion])

  // Which note a tapped part plays: its place in the face's layer order, or
  // the next note along for taps between parts, so repeat taps make a tune.
  const tapNoteRef = useRef(0)
  const offFeatureTapsRef = useRef(0)
  const noteFor = useCallback((target: Element) => {
    const i = FLIP_GROUP_ORDER.findIndex((cls) =>
      target.closest(`.${CSS.escape(cls)}`),
    )
    if (i >= 0) return i
    tapNoteRef.current = (tapNoteRef.current + 1) % FLIP_GROUP_ORDER.length
    return tapNoteRef.current
  }, [])

  // Shared interaction logic. Every tap does something: the eyes, brows and
  // mouth change the mood; anything else (cheeks, hair, glasses, the space
  // around the face) alternates between new colours and a new mood.
  const handleInteraction = useCallback(
    (target: Element) => {
      const region: FaceRegion | null = getRegionFromTarget(target)

      if (!hasInteracted) setHasInteracted(true)

      if (region === 'eye' || region === 'mouth') {
        const nextMood = getNextMood(mood)
        onMoodChange(nextMood)
        playNote(0)
        announce(`Expression changed to ${MOOD_LABEL[nextMood]}`)
      } else if (offFeatureTapsRef.current++ % 2 === 1) {
        // Every second tap away from the features changes the expression,
        // so the face doesn't only ever change colour.
        const nextMood = getNextMood(mood)
        onMoodChange(nextMood)
        playNote(noteFor(target))
        announce(`Expression changed to ${MOOD_LABEL[nextMood]}`)
      } else {
        // No index: move on to the next palette. (Passing the current index
        // re-applied the colours already showing, so cheek taps looked dead.)
        triggerFlip()
        playNote(noteFor(target))
        announce('Colour scheme changed')
      }
    },
    [
      hasInteracted,
      mood,
      triggerFlip,
      onMoodChange,
      playNote,
      announce,
      noteFor,
    ],
  )

  // Click handler
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      handleInteraction(e.target as Element)
    },
    [handleInteraction],
  )

  // Keyboard handler
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleInteraction(e.target as Element)
      }
    },
    [handleInteraction],
  )

  return (
    <div
      ref={containerRef}
      className={styles.faceContainer}
      data-mood={mood}
      aria-label="Interactive face illustration of Maz Hermon"
      role="group"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 445.25 434.19"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <defs>
          {/* Eye shapes the pupils and blink lids are clipped to: the eye
              whites of each expression. They sit in the pupils group's
              space, which CSS shifts by (-3, -1) like the other smile_
              groups, so the rest whites (unshifted) are moved by (3, 1). */}
          <clipPath id="leftEyeSmile">
            <path
              d="M175.35,166.45c-8,.65-17.5,6.91-17.44,7.69s6.8,5.18,14.27,6.14a19.33,19.33,0,0,0,4.3.12,17.7,17.7,0,0,0,4.4-1,23.12,23.12,0,0,0,10-7.18C188.37,166.18,175.35,166.45,175.35,166.45Z"
              transform="translate(0 -5.27)"
            />
          </clipPath>
          <clipPath id="rightEyeSmile">
            <path
              d="M253.68,165.69c-8.83-2-18.87,6.94-18.87,6.94a42.61,42.61,0,0,0,12.36,6.89,19.7,19.7,0,0,0,3.88.86,14.85,14.85,0,0,0,5.52-.52,30.22,30.22,0,0,0,10.48-5.72C264.61,170.87,262.52,167.65,253.68,165.69Z"
              transform="translate(0 -5.27)"
            />
          </clipPath>
          <clipPath id="leftEyeRest">
            <path
              d="M187.5,172.6s-6,8.8-15,8.9-18-8.9-18-9.9,10-8,18-8C172.5,163.6,185.5,164.6,187.5,172.6Z"
              transform="translate(3 -4.27)"
            />
          </clipPath>
          <clipPath id="rightEyeRest">
            <path
              d="M233.5,170.6s9-10,18-9,11.43,4,14.22,7c0,0-7.22,8-15.22,8S233.5,170.6,233.5,170.6Z"
              transform="translate(3 -4.27)"
            />
          </clipPath>
          {/* The lids' clips are 10% larger, so a shut eye covers the
              white's anti-aliased edge too. */}
          <clipPath id="leftEyeSmileLid">
            <path
              d="M175.35,166.45c-8,.65-17.5,6.91-17.44,7.69s6.8,5.18,14.27,6.14a19.33,19.33,0,0,0,4.3.12,17.7,17.7,0,0,0,4.4-1,23.12,23.12,0,0,0,10-7.18C188.37,166.18,175.35,166.45,175.35,166.45Z"
              transform="translate(0 -5.27) translate(174.4 173.5) scale(1.1) translate(-174.4 -173.5)"
            />
          </clipPath>
          <clipPath id="rightEyeSmileLid">
            <path
              d="M253.68,165.69c-8.83-2-18.87,6.94-18.87,6.94a42.61,42.61,0,0,0,12.36,6.89,19.7,19.7,0,0,0,3.88.86,14.85,14.85,0,0,0,5.52-.52,30.22,30.22,0,0,0,10.48-5.72C264.61,170.87,262.52,167.65,253.68,165.69Z"
              transform="translate(0 -5.27) translate(251 173) scale(1.1) translate(-251 -173)"
            />
          </clipPath>
          <clipPath id="leftEyeRestLid">
            <path
              d="M187.5,172.6s-6,8.8-15,8.9-18-8.9-18-9.9,10-8,18-8C172.5,163.6,185.5,164.6,187.5,172.6Z"
              transform="translate(3 -4.27) translate(171 172.5) scale(1.1) translate(-171 -172.5)"
            />
          </clipPath>
          <clipPath id="rightEyeRestLid">
            <path
              d="M233.5,170.6s9-10,18-9,11.43,4,14.22,7c0,0-7.22,8-15.22,8S233.5,170.6,233.5,170.6Z"
              transform="translate(3 -4.27) translate(249.6 169) scale(1.1) translate(-249.6 -169)"
            />
          </clipPath>
        </defs>
        <g
          className="head_base"
          data-region="cheek"
          tabIndex={0}
          role="button"
          aria-label="Change colour scheme"
        >
          <path
            className="cls-1"
            d="M135.5,36.6a1,1,0,0,0,.41.67C135.66,36.59,135.5,36.2,135.5,36.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-2"
            d="M408.79,354.86s-26.2-22.92-33.84-27.29-22.93-10.92-27.29-13.1-15.28-2.18-17.47-4.36-1.09-9.83-5.45-7.65-14.19-4.36-14.19-4.36l-14.19-5.46-7.77-3.28L171.92,285s-25.11,13.1-28.38,17.46-14.19,5.46-17.47,7.65-20.74,15.28-26.19,17.46S80.23,334.12,77,337.39s-13.09,2.19-26.19,14.19-37.12,19.65-38.21,27.29S0,439.45,0,439.45H445.25S418.61,362.5,408.79,354.86Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-3"
            d="M155.5,283.6v28s-4,11-3,16,8,49,42,73,71-3,81-18,36-58,13-81l-11-4-1-27Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-4"
            d="M213,42.1s-102,5-83,135c0,0-10-10-12,6,0,0-2,24,8,47a14,14,0,0,0,7,6s28,88,76,89l14.51-1.83C280,317.1,287,233.1,287,233.1c5-2,3.51-4.83,3.51-4.83,10-23,8-47,8-47-2-16-8.51-8.17-8.51-8.17,9-133-77.49-130.83-77.49-130.83"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-5"
            d="M191.5,269.6s16,6,39,1c0,0,9,0,10-1s7,2,7,0,2-5,0-6-9-3-11-3-8-1-10-1-14,3-20,2-11,1-12,1-9-1-12,1,5,7,5,7Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-6"
            d="M261.5,320.6"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M161.5,153.6s-17,4-17,6,7,4,6,5-4,0-6,5,3,10,5,9,15,4,17,5,18-3,18-1,4,3-2,6-14,5-12,6,12,0,12,0,9-5,11-9,5-13,2-19S170.5,146.6,161.5,153.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M226.5,176.6c.59,2.16,7,12,11,14s10,5,13,5,6,0-1-4-13-8-7-9,14-2,14-2,14,0,18-2,6-12,6-12-4-9-8-10-34-3-36-2S223.5,165.6,226.5,176.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M129.5,182.6s-6-6-8,2a81.2,81.2,0,0,0-2,17s2,15,5,17,2,1,0-3-5-17-2-25,1.08-8,5-6S130.5,183.6,129.5,182.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M129.32,213.27s-10.5-12-1.16-19.83l1,18.21Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M291.67,226.28s3.83-10.68,4.83-13.68,0-12,0-15v-8c0-1,1-15-2-12s-2.66,6-2.83,7.49S291.67,226.28,291.67,226.28Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M196.5,193.6c-2,1-10,9-15,12s-21,4-21,4-1,8,3,9,16-6,16,0a16.84,16.84,0,0,1-5,12c-2,2-4,13-4,14s8-12,13-15,11-3,11-5S196.5,193.6,196.5,193.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M223.5,188.6s12,15,16,17,11,2,14,2,15,4,10,6-13-1-17,0-6,4-4,6,10,13,12,16a28.29,28.29,0,0,1,3,6,22,22,0,0,1-9-8c-4-6-10-13-11-13s-8,0-9-2S221.5,192.6,223.5,188.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M276.5,274.6s0,35,4,41,0-5,0-7-1-9,2-7,0-2-1-3-4,6-4-22C277.5,276.6,276.5,272.6,276.5,274.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M131.5,201.6s2,14,6,18,14,6,15,8,8,9,7,12,3,9,6,10,12,9,12,9-14,18-11,23,15,12,15,12,39-22,62-3,13-12,13-12l-3-25-13.71-9.72s14.71-3.28,18.71-2.28,7,.83,8-4.59,10-21.41,14-23.41,5.89-14.36,8.44-5.68-9.44,41.68-8.44,44.68-17,41-17,41l-15,17-34,14-37-18-33-48-9-31.32Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M131.5,151.6s6-8,7-12,3-16,3-19,5-22,5-22-4.48-17.94,6.76-17,12.24,3,17.24,0,8-6,16-4,7,1,16-1,12-7,23-5,24-4,31,7,10,16,14,28,4,20,9,25,5-2,5,8,0,16.45,2,14.73,4-16.73,3-23.73-6-35-6-35l-18-32-28-12-31-5-36,5-26,12-9,21-14,31Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M144.5,137.6s37-21,52-18,17,3,21,0,17-4,26,0,18,11,21,12,12,7,13,6,3-9,0-13-23-16-24-17-29-6-37-5-22,0-24,0-17,0-22,4S138.5,140.6,144.5,137.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-3"
            d="M223.5,283.6s-8-3-10-3-9,0-10,3-8,16-9,17,3,12,5,13,33-3,33-3,9-8,7-11S223.5,283.6,223.5,283.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-9"
            d="M210.5,290.6s-7-10-8-10-2-6,3-7,13-2,15,0,5,4,2,8a45.37,45.37,0,0,0-5,9Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M227.61,208.29s-9.06-36.43-17.93-36.92v-.05c-.06,0-.12,0-.19,0h-.19v0C200.54,173,195,210.29,195,210.29s-9.36,10.59-2.94,17.21,16.39,6,16.39,6a7.94,7.94,0,0,0,3.74,1.62v.15a5.21,5.21,0,0,0,.69-.1c.23,0,.45,0,.69,0V235a7.87,7.87,0,0,0,3.5-2.06s10-.62,15.54-8S227.61,208.29,227.61,208.29Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-10"
            d="M206.65,228.3s-5-6-8-1c0,0-1,1,2,2S206.65,230.3,206.65,228.3Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-10"
            d="M218.49,227.3s5-6,8-1c0,0,1,1-2,2S218.49,229.3,218.49,227.3Z"
            transform="translate(0 -5.27)"
          />
          <g className="cls-11">
            <path
              className="cls-12"
              d="M225.79,218.3c-6-2-10-2-11-3s-7-3-12,0a36.85,36.85,0,0,1-9,4,49.18,49.18,0,0,0-4,5.21,8.17,8.17,0,0,0,1.43,2c6.42,6.62,16.4,6,16.4,6a7.93,7.93,0,0,0,3.73,1.62v.15a4.84,4.84,0,0,0,.68-.1c.23,0,.45,0,.69,0V234a7.87,7.87,0,0,0,3.51-2.06s7.65-.47,13.29-5.53C229.6,223.09,228.92,219.34,225.79,218.3Z"
              transform="translate(0 -5.27)"
            />
          </g>
        </g>
        <g className="rest_mouth" data-region="mouth">
          <path
            className="cls-7 rest_mouth_default"
            d="M246.5,260.6h-9s-14-2-16-1-10.56,2.38-11.28,2.19-9.72-1.19-10.72-1.19h-7l-6,1-5-2h6s20,0,24,1,9-4,20-2S246.5,260.6,246.5,260.6Z"
            transform="translate(0 -5.27)"
          />
        </g>
        <g className="rest_face" data-region="cheek">
          <path
            className="cls-13"
            d="M233.5,170.6s9-10,18-9,11.43,4,14.22,7c0,0-7.22,8-15.22,8S233.5,170.6,233.5,170.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-13"
            d="M187.5,172.6s-6,8.8-15,8.9-18-8.9-18-9.9,10-8,18-8C172.5,163.6,185.5,164.6,187.5,172.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-9"
            d="M189.5,172.6s-16-17-35-1c0,0-8,2-4-3,0,0,10-11,23-9,0,0,12,0,17,10l1,3A1.39,1.39,0,0,1,189.5,172.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-3"
            d="M180.5,164.6s5,11,0,15a31,31,0,0,1-10,2c-5,0,2,1,2,1s13-1,17-6-3-9-3-9Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-3"
            d="M157.83,170.06s-1.33.54-.33,3.54c.83,2.49,5.1,5,7.68,6.32.52.28,1,.51,1.32.68,2,1-11-4-11-5s-2,1-3,0S153.17,168.53,157.83,170.06Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-9"
            d="M265.5,169.6s-5-10-21-6c0,0-6,0,4-3,0,0,10,0,15,3s7,2,7,3S267.5,171.6,265.5,169.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-3"
            d="M239.5,165.6c.71-.71-10,5-8,6s7,4,8,4S234.5,170.6,239.5,165.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-4"
            d="M227.84,207.5c-.83.05-1.34.1-1.34.1-5.68-13.26-10.86-17.94-15.3-18.15h0c-5.33-2.16-1.68-17.84-1.68-17.84-2,0-4.58,3.67-4.58,3.67l-1.21,18.17h0c-5.17,5.87-8.21,16.16-8.21,16.16l-2.32,2.19c-2.35,3.53-5.57,10.09-1.08,14.71,6.41,6.62,16.39,6,16.39,6a7.94,7.94,0,0,0,3.74,1.62v.15a5.21,5.21,0,0,0,.69-.1c.23,0,.45,0,.69,0V234a7.87,7.87,0,0,0,3.5-2.06s10-.62,15.54-8C237.71,217.31,229.37,208.94,227.84,207.5Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-3"
            d="M203.5,232.6s-13-2-6-7c3.45-2.47,4.5-2.76,6-2,3.29,1.68,2.5,4.15,3.5,5.23s7.6,5.53,10,0c3.74-8.61,6.5-8.23,8.5-5.23,2.22,3.33,6,4,5,4S216.5,234.76,203.5,232.6Z"
            transform="translate(0 -5.27)"
          />
        </g>
        <g className="smile_face" data-region="cheek">
          <ellipse className="cls-9" cx="212.25" cy="253.19" rx="31" ry="8" />
          <path
            className="cls-8"
            d="M187.92,219.58c-3.49,1.74-19.82,21.54-20,28,0,2-4,13-4,8C167.05,238.38,171.43,226.36,187.92,219.58Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M236.92,219.58c5.68,8.17,20,21.81,21,33C280.32,264.86,237.45,203.91,236.92,219.58Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-6"
            d="M206.92,250.58"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-13"
            d="M231.21,247.84c-2.54,1.06-2.1,6.08-5.29.74-2.31-1.49-3,3.8-5,3-5.47-7.64-10.08,2.56-11,1-1.55-4.08-9.51-3.63-11,0-4.63-5.3-2.94.48-5,0-6.68-11.83-8.07,5.49-3,7,4.46-8.4,3.68,2.22,8-1,2-1.41,3.27,2.12,5,2a49.49,49.49,0,0,1,15,1c2.54-1.29,1.42-6.23,6-3,3.12.29,1.43-6.15,4-2,1.35,4.59,4.91.56,4-2C239.15,254.85,238.27,248,231.21,247.84Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-13"
            d="M234.2,252.4c.09-.05,0-.14-.17-.24C234.1,252.33,234.16,252.43,234.2,252.4Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-14"
            d="M181.88,189.43a17.7,17.7,0,0,1-4.4,1,19.33,19.33,0,0,1-4.3-.12"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M214.92,246.45c-9.79,1.87-4.27-4.51-20,4-1,0-11,1-12,1-3.51,2.06,13.44.59,13,1h10c2,0,4,3,6,2,7.15-4.12,17.91-4.63,26-3,2.78-1.72-13.53-2.28-14-4C222.92,246.45,217.92,244.45,214.92,246.45Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-8"
            d="M188.92,257.58c-9.44-10.18-14.28,2.05-8,9,17.22,17.45,52.33,12.32,68-7,5-6-4-10-8-5s-17,10-14,9C220.44,266.35,194.62,267.24,188.92,257.58Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-4"
            d="M224.92,194.58c-3.19-3,.18-22.22-12-22-12.29.74-7.67,12.39-12,20-5.65,7.92-17.15,20.39-12,31,3.63,4.59,7.27-.26,12,1,4.72,5.92,10.78,11.87,17,4,2.49-3.26,5.89-6.89,10-5C248.12,228.54,230.33,201.92,224.92,194.58Z"
            transform="translate(0 -5.27)"
          />
        </g>
        <g
          className="smile_eyes_bg"
          data-region="eye"
          tabIndex={0}
          role="button"
          aria-label="Change face expression"
        >
          <path
            className="cls-13"
            d="M253.68,165.69c-8.83-2-18.87,6.94-18.87,6.94a42.61,42.61,0,0,0,12.36,6.89,19.7,19.7,0,0,0,3.88.86,14.85,14.85,0,0,0,5.52-.52,30.22,30.22,0,0,0,10.48-5.72C264.61,170.87,262.52,167.65,253.68,165.69Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-13"
            d="M175.35,166.45c-8,.65-17.5,6.91-17.44,7.69s6.8,5.18,14.27,6.14a19.33,19.33,0,0,0,4.3.12,17.7,17.7,0,0,0,4.4-1,23.12,23.12,0,0,0,10-7.18C188.37,166.18,175.35,166.45,175.35,166.45Z"
            transform="translate(0 -5.27)"
          />
        </g>
        {/* Pupils, then the blink lids, inside each eye's white. The clip
            is on the group, not the circle: a clip on the circle moves with
            the circle's transform, so the pupils used to slide out over the
            face. Lids drop over the pupils and never cover the lines around
            the eye. */}
        <g className="smile_eye-pupils" data-region="eye">
          <g clipPath={`url(#leftEye${eyeShape})`}>
            <circle
              cx="172.25"
              cy="169.19"
              r="7"
              ref={(el) => {
                leftPupilRef.current = el
              }}
            />
          </g>
          <g clipPath={`url(#leftEye${eyeShape}Lid)`}>
            <g className="blink_lid" aria-hidden="true">
              <rect className="cls-4" x="150" y="152" width="46" height="32" />
            </g>
          </g>
          <g clipPath={`url(#rightEye${eyeShape})`}>
            <circle
              cx="248.25"
              cy="168.19"
              r="7"
              ref={(el) => {
                rightPupilRef.current = el
              }}
            />
          </g>
          <g clipPath={`url(#rightEye${eyeShape}Lid)`}>
            <g className="blink_lid" aria-hidden="true">
              <rect className="cls-4" x="228" y="150" width="46" height="32" />
            </g>
          </g>
        </g>
        <g className="smile_eyes" data-region="eye">
          <path
            className="cls-9"
            d="M192.79,171.16s-17-11.64-34.95,2.07c0,0-7.85,2.17-4.17-1.95,0,0,9.28-9.18,22.37-8.71,0,0,12-1,17.56,6.23l1.18,2.2A1.69,1.69,0,0,1,192.79,171.16Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-3"
            d="M184.32,166.72s5.87,10.56,1.21,14.95a31,31,0,0,1-9.8,2.81c-5,.4,2.07.83,2.07.83s12.88-2.05,16.46-7.36-3.72-8.73-3.72-8.73Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-3"
            d="M160.3,173.54s-1.15.86.59,3.5c1.44,2.19,6.22,3.49,9.05,4.12l1.45.31c2.19.45-11.66-1-11.92-2s-1.67,1.48-2.89.77S155.39,173.26,160.3,173.54Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-9"
            d="M266.73,174.17s-3.89-10.48-20.23-8.25c0,0-6-.65,4.31-2.55,0,0,9.94,1.09,14.58,4.62s6.74,2.75,6.63,3.74S268.5,176.38,266.73,174.17Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-3"
            d="M241.32,168.36c.78-.62-10.49,3.88-8.61,5.1s6.52,4.73,7.52,4.84S235.8,172.79,241.32,168.36Z"
            transform="translate(0 -5.27)"
          />
        </g>
        <g className="hair" data-region="cheek">
          <path
            className="cls-9"
            d="M299.5,110.6v-11c0-3-3-9-3-9v-4l-4-5s-6-6,0-6-5-3-6,0-8-2-5-8,4-7,7-6,4,2,7,2a7.47,7.47,0,0,0-3-3c-2-1-6-3-10-1s-3,5-5,4-3-5-3-7-2-6-2-7-5-4-2-5,5-1,5-2,1-3-2-2-4,3-6,2-9-5-1-5,9-2,9-2-3,2-6,1-7-1-8,0-1,1-4,1-9-1-9-3-2-3-2-5-1-5-4-5-7-1-8,0-7,2-7,0a44,44,0,0,0-2-10c-1-3-2-6-8-6,0,0,9,7,7,13s-9,4-10,3-8-3-10-4-6-5-2-6,6,0,6,0a6.85,6.85,0,0,0-8-2c-5,2-4,4-5,5s-4,6-8,4-4-3-8-5-8-1-7-6,5-4,5-4-2-3-6,0-2,8,1,10,6,7,3,9-5,0-5-3,2-3,2-3-4-1-5,3-2,6-3,6-8,2-10,0-6,0-7,1-4,5-4,6-1,5-3,4c-1.55-.78-3.71-1.56-4.59-2.33a12,12,0,0,0,1.59,3.33c1,1,1,3-2,4s-14,4-15,15c0,0-6-5-2-13,0,0-5,8-3,13s7,8,4,10-6,5-6-3c0,0-3,2-1,5s3,4,3,5-3,4-1,6,5,2,2,6-10,5-10,1,2-4,2-4-5,0-4,4,1,5,3,8,6,4,3,8-4,5-1,8,1,8,4,10-1,5-3,2-4-2-2,2,4,5,3,7-4,2,0,4,5,4,5,4a24.09,24.09,0,0,0,3,11c3,5,4,12,4,12s4,5,4,7,1,51,5,64,2,14,2,14,19,49,37,62,13,14,16,16,17,6,17,6,25,2,33-5,13-9,13-9l4-7s7-10,9-10,13-20,14-23,13-35,14-51,0-48,0-48-2-29,1-30,4-5,4-8-1-4,0-9a40.53,40.53,0,0,1,3-10C300.5,122.6,299.5,112.6,299.5,110.6Zm-51,161c0,2-4,6-4,6l-6,5s-2,13-4,18-9,5-13,4-4-2-7-3-6,3-11,5-6-5-6-5-2-3-3-5-13-12-15-14-3-12-2-15,3-8,5-8,14-6,15-6,10-4,11-3,7,2,9,1,8-2,9-2,7,4,8,3,7,4,8,4,4,5,5,6,3,4,3,5S248.5,269.6,248.5,271.6Zm35-54c-3,20-17,20-18,25s0,7-4,8-5-3-10-4-16-2-20-9-12-4-14-4-1,4-9,0-8,6-15,6-17,6-20,7-6,9-13,7-19-11-23-22-6-39-6-43c0,0,1-45,1-51a102.47,102.47,0,0,1,11-44c10-20,33-21,36-20s11-2,17-4,40-2,40-2c22-1,39,35,39,35s3,11,4,14,7,18,7,18v24l2,14s1,25,0,31S285.43,204.74,283.5,217.6Z"
            transform="translate(0 -5.27)"
          />
        </g>
        <g className="glasses" data-region="cheek">
          <path
            className="cls-15"
            d="M289,156.1c-2-1-40-9-57,0,0,0-5,3-7,4l-27,1s-4-1-6-3c0,0-16-11-56-2h-8l-2,4a11,11,0,0,1,3,7s1,27,12,36a22.58,22.58,0,0,0,14,7,93.06,93.06,0,0,0,18,0s10-2,17-8c0,0,8-9,9-18s3-17,11-17,9,5,9,8c0,0,2,14,6,19,0,0,8,14,19,15,0,0,15,2,22,0s20-8,23-25a81.1,81.1,0,0,0,3-16s0-5,5-5v-5S291,157.1,289,156.1Zm-96,35c-9,22-38,16-38,16-15-1-21-25-21-25-4-14,4-22,4-22,9-7,34-5,34-5,16-1,23,14,23,14A28.4,28.4,0,0,1,193,191.1Zm92-10c-2,17-14,23-14,23-11,5-31,0-31,0-11-4-17-22-17-22-3-17,8-22,8-22,19-11,44-4,44-4C286,159.1,285,181.1,285,181.1Z"
            transform="translate(0 -5.27)"
          />
          <circle className="cls-13" cx="288.54" cy="160.35" r="1.49" />
          <circle className="cls-13" cx="291.51" cy="155.39" r="1.49" />
          <circle className="cls-13" cx="132.99" cy="158.37" r="1.49" />
          <circle className="cls-13" cx="130.99" cy="154.37" r="1.49" />
        </g>
        <g className="rest_brows" data-region="eye">
          <path
            className="cls-9"
            d="M181.5,155.6c2,0,6-1,7-2s1-3,0-5-5-4-7-4-17,0-18,1-7,2-9,2-7,3-8,4,0,5,2,5,13,1,16,0S180.5,155.6,181.5,155.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-9"
            d="M273.5,144.6c-2-1-7-5-10-5a27.69,27.69,0,0,0-9,1c-3,1-9-1-11-1s-3,0-8,4a41.19,41.19,0,0,1-10,6c-2,1,0,1,1,2s2,1,1,2,7,1,7,1,6-4,9-4,10,0,12-1,5-2,10,1,9,4,10,4,5,3,4-1a11.85,11.85,0,0,0-4-7Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-9"
            d="M181.5,155.6c2,0,6-1,7-2s1-3,0-5-5-4-7-4-17,0-18,1-7,2-9,2-7,3-8,4,0,5,2,5,13,1,16,0S180.5,155.6,181.5,155.6Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-9"
            d="M273.5,144.6c-2-1-7-5-10-5a27.69,27.69,0,0,0-9,1c-3,1-9-1-11-1s-3,0-8,4a41.19,41.19,0,0,1-10,6c-2,1,0,1,1,2s2,1,1,2,7,1,7,1,6-4,9-4,10,0,12-1,5-2,10,1,9,4,10,4,5,3,4-1a11.85,11.85,0,0,0-4-7Z"
            transform="translate(0 -5.27)"
          />
        </g>
        <g className="smile_brows" data-region="eye">
          <path
            className="cls-9"
            d="M180.42,151.64c2-.21,5.87-1.62,6.76-2.72s.68-3.09-.52-5-5.39-3.46-7.38-3.25-16.91,1.76-17.8,2.86-6.75,2.72-8.74,2.92-6.65,3.72-7.54,4.81.51,5,2.5,4.77,13-.36,15.92-1.66S179.43,151.74,180.42,151.64Z"
            transform="translate(0 -5.27)"
          />
          <path
            className="cls-9"
            d="M277.69,145.64c-1.89-1.19-6.49-5.64-9.48-5.93a27.81,27.81,0,0,0-9,.14c-3.08.71-8.87-1.85-10.86-2s-3-.28-8.34,3.23a41.55,41.55,0,0,1-10.53,5c-2.08.8-.09,1,.81,2.08s1.9,1.19.81,2.09,6.87,1.66,6.87,1.66,6.35-3.41,9.34-3.13,9.95,1,12,.15,5.17-1.52,9.86,1.94,8.58,4.84,9.57,4.93,4.7,3.47,4.08-.61a11.87,11.87,0,0,0-3.32-7.35Z"
            transform="translate(0 -5.27)"
          />
        </g>
      </svg>
      <div className="visually-hidden" aria-live="polite" id="face-announcer" />
      {!hasInteracted && (
        <p className={styles.interactionHint}>Click my face to play</p>
      )}
    </div>
  )
}
