'use client'

import { useEffect, useRef, useCallback } from 'react'

interface PupilOffset {
  x: number
  y: number
}

export function clampPupilOffset(
  dx: number,
  dy: number,
  maxRadius: number,
): PupilOffset {
  const distance = Math.sqrt(dx * dx + dy * dy)
  if (distance === 0) return { x: 0, y: 0 }
  if (distance <= maxRadius) return { x: dx, y: dy }

  const scale = maxRadius / distance
  return { x: dx * scale, y: dy * scale }
}

interface EyeCentre {
  x: number
  y: number
}

interface UseMouseTrackingOptions {
  svgRef: React.RefObject<SVGSVGElement | null>
  leftEyeCentre: EyeCentre
  rightEyeCentre: EyeCentre
  maxRadius: number
  enabled: boolean
  /** Live getter for whether the face is horizontally flipped (mirrored). */
  isFlipped?: () => boolean
  /** SVG x-coordinate to mirror around when isFlipped() is true. */
  flipCentreX?: number
}

export function useMouseTracking({
  svgRef,
  leftEyeCentre,
  rightEyeCentre,
  maxRadius,
  enabled,
  isFlipped,
  flipCentreX,
}: UseMouseTrackingOptions) {
  const leftPupilRef = useRef<SVGElement | null>(null)
  const rightPupilRef = useRef<SVGElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const isLockedRef = useRef(false)
  const lockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const updatePupils = useCallback(
    (clientX: number, clientY: number) => {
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

      const flipped = isFlipped?.() ?? false
      const cx = flipCentreX ?? 0

      // Visible eye centres in world space — when flipped, the two pupil
      // elements swap visible sides, and each rendered position is mirrored
      // around cx.
      const visibleLeftCentre = flipped
        ? { x: 2 * cx - rightEyeCentre.x, y: rightEyeCentre.y }
        : leftEyeCentre
      const visibleRightCentre = flipped
        ? { x: 2 * cx - leftEyeCentre.x, y: leftEyeCentre.y }
        : rightEyeCentre

      const leftOffset = clampPupilOffset(
        svgX - visibleLeftCentre.x,
        svgY - visibleLeftCentre.y,
        maxRadius,
      )
      const rightOffset = clampPupilOffset(
        svgX - visibleRightCentre.x,
        svgY - visibleRightCentre.y,
        maxRadius,
      )

      // When the parent group has scaleX(-1), the local translate's x is
      // mirrored on render. Negate the local x to compensate so the rendered
      // displacement matches the world-space offset we computed.
      const sign = flipped ? -1 : 1

      // After flip the elements swap visible sides — the element holding the
      // visible-left pupil is rightPupilRef, and vice versa.
      const visibleLeftEl = flipped ? rightPupilRef.current : leftPupilRef.current
      const visibleRightEl = flipped ? leftPupilRef.current : rightPupilRef.current

      if (visibleLeftEl) {
        visibleLeftEl.setAttribute(
          'transform',
          `translate(${sign * leftOffset.x}, ${leftOffset.y})`,
        )
      }
      if (visibleRightEl) {
        visibleRightEl.setAttribute(
          'transform',
          `translate(${sign * rightOffset.x}, ${rightOffset.y})`,
        )
      }
    },
    [svgRef, leftEyeCentre, rightEyeCentre, maxRadius, enabled, isFlipped, flipCentreX],
  )

  const lockPupils = useCallback(
    (x: number, y: number, durationMs: number) => {
      const leftPupil = leftPupilRef.current
      const rightPupil = rightPupilRef.current

      const flipped = isFlipped?.() ?? false
      const sign = flipped ? -1 : 1
      const tx = sign * x

      if (leftPupil) leftPupil.setAttribute('transform', `translate(${tx}, ${y})`)
      if (rightPupil) rightPupil.setAttribute('transform', `translate(${tx}, ${y})`)

      isLockedRef.current = true
      if (lockTimeoutRef.current) clearTimeout(lockTimeoutRef.current)
      lockTimeoutRef.current = setTimeout(() => {
        isLockedRef.current = false
      }, durationMs)
    },
    [isFlipped],
  )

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

    return () => {
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('touchmove', handleTouch)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (lockTimeoutRef.current) clearTimeout(lockTimeoutRef.current)
    }
  }, [enabled, updatePupils])

  return { leftPupilRef, rightPupilRef, lockPupils }
}
