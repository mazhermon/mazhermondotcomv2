'use client'

import { useEffect, useRef, useCallback } from 'react'

interface PupilOffset {
  x: number
  y: number
}

/**
 * Where a pupil sits when the eye looks at a point (dx, dy) away from it.
 * Real eyes turn by angle, not distance: a pointer on the face reads as
 * looking at you (near centre), and the pupil only nears its limit as the
 * pointer moves well away. `softness` is that "near" distance in SVG
 * units. The limit is an oval because eyes travel further side to side
 * than up and down before the lids cover them.
 */
export function gazeOffset(
  dx: number,
  dy: number,
  rangeX: number,
  rangeY: number,
  softness: number,
): PupilOffset {
  const reach = Math.sqrt(dx * dx + dy * dy + softness * softness)
  return { x: (dx / reach) * rangeX, y: (dy / reach) * rangeY }
}

interface EyeCentre {
  x: number
  y: number
}

interface UseMouseTrackingOptions {
  svgRef: React.RefObject<SVGSVGElement | null>
  leftEyeCentre: EyeCentre
  rightEyeCentre: EyeCentre
  rangeX: number
  rangeY: number
  softness: number
  /** Where each pupil sits looking straight ahead, from its drawn spot. */
  leftRest?: PupilOffset
  rightRest?: PupilOffset
  enabled: boolean
}

const NO_OFFSET: PupilOffset = { x: 0, y: 0 }

function place(el: SVGElement | null, rest: PupilOffset, look: PupilOffset) {
  if (!el) return
  const x = +(rest.x + look.x).toFixed(2)
  const y = +(rest.y + look.y).toFixed(2)
  el.setAttribute('transform', `translate(${x}, ${y})`)
}

export function useMouseTracking({
  svgRef,
  leftEyeCentre,
  rightEyeCentre,
  rangeX,
  rangeY,
  softness,
  leftRest = NO_OFFSET,
  rightRest = NO_OFFSET,
  enabled,
}: UseMouseTrackingOptions) {
  const leftPupilRef = useRef<SVGElement | null>(null)
  const rightPupilRef = useRef<SVGElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const isLockedRef = useRef(false)
  const lockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // The last pointer position, so the eyes can look back at it when a
  // mood's hold ends instead of staying put until the pointer moves.
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null)
  // A ref, so a new rest spot (the eye shape changed with the mood) reaches
  // the handlers without re-subscribing them. Updated in the effect below.
  const restRef = useRef({ left: leftRest, right: rightRest })

  const updatePupils = useCallback(
    (clientX: number, clientY: number) => {
      lastPointerRef.current = { x: clientX, y: clientY }
      if (isLockedRef.current) return

      const svg = svgRef.current
      if (!svg || !enabled) return

      const rect = svg.getBoundingClientRect()
      const svgWidth = 445.25
      const svgHeight = 434.19
      const scaleX = svgWidth / rect.width
      const scaleY = svgHeight / rect.height

      const svgX = (clientX - rect.left) * scaleX
      const svgY = (clientY - rect.top) * scaleY

      const leftOffset = gazeOffset(
        svgX - leftEyeCentre.x,
        svgY - leftEyeCentre.y,
        rangeX,
        rangeY,
        softness,
      )
      const rightOffset = gazeOffset(
        svgX - rightEyeCentre.x,
        svgY - rightEyeCentre.y,
        rangeX,
        rangeY,
        softness,
      )

      place(leftPupilRef.current, restRef.current.left, leftOffset)
      place(rightPupilRef.current, restRef.current.right, rightOffset)
    },
    [svgRef, leftEyeCentre, rightEyeCentre, rangeX, rangeY, softness, enabled],
  )

  const lockPupils = useCallback(
    (x: number, y: number, durationMs: number) => {
      const look = { x, y }
      place(leftPupilRef.current, restRef.current.left, look)
      place(rightPupilRef.current, restRef.current.right, look)

      isLockedRef.current = true
      if (lockTimeoutRef.current) clearTimeout(lockTimeoutRef.current)
      lockTimeoutRef.current = setTimeout(() => {
        isLockedRef.current = false
        const last = lastPointerRef.current
        if (last) updatePupils(last.x, last.y)
      }, durationMs)
    },
    [updatePupils],
  )

  // Settle the pupils on their rest spots, or the pointer, when those spots
  // change. A held mood look is left alone; it re-aims when the hold ends.
  useEffect(() => {
    restRef.current = { left: leftRest, right: rightRest }
    if (isLockedRef.current) return
    const last = lastPointerRef.current
    if (last && enabled) {
      updatePupils(last.x, last.y)
    } else {
      place(leftPupilRef.current, leftRest, NO_OFFSET)
      place(rightPupilRef.current, rightRest, NO_OFFSET)
    }
  }, [leftRest, rightRest, enabled, updatePupils])

  useEffect(() => {
    if (!enabled) return

    const handleMove = (e: MouseEvent) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        updatePupils(e.clientX, e.clientY)
      })
    }

    const handleTouch = (e: TouchEvent) => {
      if (e.touches.length === 0) return
      const touch = e.touches[0]
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        updatePupils(touch.clientX, touch.clientY)
      })
    }

    document.addEventListener('mousemove', handleMove, { passive: true })
    document.addEventListener('touchmove', handleTouch, { passive: true })
    // A tap anywhere is a glance, too: phones have no hover to follow.
    document.addEventListener('touchstart', handleTouch, { passive: true })

    return () => {
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('touchmove', handleTouch)
      document.removeEventListener('touchstart', handleTouch)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (lockTimeoutRef.current) clearTimeout(lockTimeoutRef.current)
    }
  }, [enabled, updatePupils])

  return { leftPupilRef, rightPupilRef, lockPupils }
}
