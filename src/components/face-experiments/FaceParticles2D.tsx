'use client'

import { useEffect, useRef, useState } from 'react'
import {
  rasteriseFaceTargets,
  FACE_VIEWBOX,
  type FacePixelTarget,
} from './rasterize-face'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  tx: number
  ty: number
  /** css color string for fillStyle */
  color: string
  phase: number
}

export interface FaceParticles2DProps {
  /** How many particles to aim for. Capped by the count of non-transparent
   *  pixels in the rasterised face. */
  count?: number
  /** Particle disc radius in CSS pixels. */
  radius?: number
  /** Optional Canvas2D filter applied to all particle draws. */
  filter?: string
  className?: string
  /** Inner rasterise resolution. Higher = more candidate pixels, slower init. */
  rasterSize?: number
  /** Shift the rendered face up (negative) or down (positive) by this many
   *  CSS pixels. Used by the hero to lift the dotty face higher in the frame
   *  so the head doesn't sit too low. */
  yOffset?: number
  /** Called once, after the first frame of particles has been drawn. */
  onReady?: () => void
}

function rgbToCss(rgb: [number, number, number]): string {
  return `rgb(${Math.round(rgb[0] * 255)},${Math.round(rgb[1] * 255)},${Math.round(rgb[2] * 255)})`
}

export default function FaceParticles2D({
  count = 7000,
  radius = 0.9,
  filter = 'none',
  className,
  rasterSize = 720,
  yOffset = 0,
  onReady,
}: FaceParticles2DProps) {
  const onReadyRef = useRef(onReady)
  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])
  const announcedRef = useRef(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const [ready, setReady] = useState(false)
  const startedAtRef = useRef(0)
  const clickRef = useRef<{ at: number; cx: number; cy: number } | null>(null)
  // Skip the per-particle draw while the canvas is off screen (the rAF keeps
  // ticking cheaply so it resumes instantly).
  const visibleRef = useRef(true)

  useEffect(() => {
    let cancelled = false
    async function init() {
      const targets: FacePixelTarget[] = await rasteriseFaceTargets({
        size: rasterSize,
        count,
      })
      if (cancelled) return
      const pool: Particle[] = new Array(targets.length)
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i]
        const a = Math.random() * Math.PI * 2
        const r = FACE_VIEWBOX.w * 0.9 + Math.random() * 200
        pool[i] = {
          x: FACE_VIEWBOX.w / 2 + Math.cos(a) * r,
          y: FACE_VIEWBOX.h / 2 + Math.sin(a) * r,
          vx: 0,
          vy: 0,
          tx: t.x,
          ty: t.y,
          color: rgbToCss(t.rgb),
          phase: Math.random() * Math.PI * 2,
        }
      }
      particlesRef.current = pool
      startedAtRef.current = performance.now()
      setReady(true)
    }
    init()
    return () => {
      cancelled = true
    }
  }, [count, rasterSize])

  useEffect(() => {
    if (!ready) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.floor(rect.width * dpr)
      canvas.height = Math.floor(rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            ([entry]) => {
              visibleRef.current = entry.isIntersecting
            },
            { rootMargin: '200px' },
          )
        : null
    io?.observe(canvas)

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const sx = e.clientX - rect.left
      const sy = e.clientY - rect.top
      const scale = Math.min(
        rect.width / FACE_VIEWBOX.w,
        rect.height / FACE_VIEWBOX.h,
      )
      const offsetX = (rect.width - FACE_VIEWBOX.w * scale) / 2
      const offsetY = (rect.height - FACE_VIEWBOX.h * scale) / 2 + yOffset
      clickRef.current = {
        at: performance.now(),
        cx: (sx - offsetX) / scale,
        cy: (sy - offsetY) / scale,
      }
    }
    canvas.addEventListener('click', onClick)

    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visibleRef.current) return
      const particles = particlesRef.current
      const elapsed = (performance.now() - startedAtRef.current) / 1000
      const click = clickRef.current
      const clickAge = click ? (performance.now() - click.at) / 1000 : Infinity

      const rect = canvas.getBoundingClientRect()
      const scale = Math.min(
        rect.width / FACE_VIEWBOX.w,
        rect.height / FACE_VIEWBOX.h,
      )
      const offsetX = (rect.width - FACE_VIEWBOX.w * scale) / 2
      const offsetY = (rect.height - FACE_VIEWBOX.h * scale) / 2 + yOffset

      // Transparent canvas — let the host page's background show through.
      ctx.filter = 'none'
      ctx.clearRect(0, 0, rect.width, rect.height)
      ctx.filter = filter

      const stiffness = Math.min(1, elapsed / 1.6) * 0.12
      const damping = 0.84

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const dx = p.tx - p.x
        const dy = p.ty - p.y
        const driftX = Math.cos(elapsed * 0.7 + p.phase) * 0.5
        const driftY = Math.sin(elapsed * 0.9 + p.phase * 1.3) * 0.5

        p.vx = (p.vx + dx * stiffness + driftX * 0.1) * damping
        p.vy = (p.vy + dy * stiffness + driftY * 0.1) * damping

        if (click && clickAge < 0.6) {
          const ix = p.x - click.cx
          const iy = p.y - click.cy
          const dist = Math.sqrt(ix * ix + iy * iy) + 0.001
          const fall = Math.max(0, 1 - dist / 250)
          const decay = 1 - clickAge / 0.6
          const force = fall * decay * 18
          p.vx += (ix / dist) * force
          p.vy += (iy / dist) * force
        }

        p.x += p.vx
        p.y += p.vy

        const sx = offsetX + p.x * scale
        const sy = offsetY + p.y * scale
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(sx, sy, radius, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!announcedRef.current) {
        announcedRef.current = true
        onReadyRef.current?.()
      }
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io?.disconnect()
      canvas.removeEventListener('click', onClick)
    }
  }, [ready, radius, filter, yOffset])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        cursor: 'crosshair',
        background: 'transparent',
      }}
    />
  )
}
