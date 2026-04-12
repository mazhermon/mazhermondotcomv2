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
}

export function useMouseTracking({
  svgRef,
  leftEyeCentre,
  rightEyeCentre,
  maxRadius,
  enabled,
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

      const leftOffset = clampPupilOffset(
        svgX - leftEyeCentre.x,
        svgY - leftEyeCentre.y,
        maxRadius,
      )
      const rightOffset = clampPupilOffset(
        svgX - rightEyeCentre.x,
        svgY - rightEyeCentre.y,
        maxRadius,
      )

      const leftPupil = leftPupilRef.current
      const rightPupil = rightPupilRef.current

      if (leftPupil) {
        leftPupil.setAttribute(
          'transform',
          `translate(${leftOffset.x}, ${leftOffset.y})`,
        )
      }
      if (rightPupil) {
        rightPupil.setAttribute(
          'transform',
          `translate(${rightOffset.x}, ${rightOffset.y})`,
        )
      }
    },
    [svgRef, leftEyeCentre, rightEyeCentre, maxRadius, enabled],
  )

  const lockPupils = useCallback((x: number, y: number, durationMs: number) => {
    const leftPupil = leftPupilRef.current
    const rightPupil = rightPupilRef.current

    if (leftPupil) leftPupil.setAttribute('transform', `translate(${x}, ${y})`)
    if (rightPupil) rightPupil.setAttribute('transform', `translate(${x}, ${y})`)

    isLockedRef.current = true
    if (lockTimeoutRef.current) clearTimeout(lockTimeoutRef.current)
    lockTimeoutRef.current = setTimeout(() => {
      isLockedRef.current = false
    }, durationMs)
  }, [])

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
