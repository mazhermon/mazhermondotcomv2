'use client'

import { useEffect, useMemo, useRef } from 'react'
import { sampleFaceTargets, FACE_BOUNDS, type FaceTarget } from './sample-targets'

const TAG_COLOR: Record<FaceTarget['tag'], string> = {
  head: '#f3d6c2', // warm peach
  hair: '#1d1a18',
  glasses: '#0f1216',
  eyes: '#2a2a2a',
  pupils: '#0a0a0a',
  brows: '#3b2a22',
  mouth: '#a83a32',
  pupil: '#0a0a0a',
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  tx: number
  ty: number
  tag: FaceTarget['tag']
  /** per-particle phase for idle drift */
  phase: number
}

export interface FaceParticles2DProps {
  /** How many particles to aim for. Renders fewer if the device is slow. */
  count?: number
  /** Background colour. */
  background?: string
  /** Particle disc radius in CSS pixels. */
  radius?: number
  className?: string
}

export default function FaceParticles2D({
  count = 1400,
  background = '#0c0a07',
  radius = 1.6,
  className,
}: FaceParticles2DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const targetsRef = useRef<FaceTarget[]>([])
  const tickRef = useRef(0)
  const startedAtRef = useRef(0)
  // Click bursts: when the user clicks, all particles get an impulse from
  // the click point. We track time-of-click and impulse direction here.
  const clickRef = useRef<{ at: number; cx: number; cy: number } | null>(null)

  // Sample targets once on mount.
  const targetsKey = useMemo(() => count, [count])
  useEffect(() => {
    targetsRef.current = sampleFaceTargets({ total: targetsKey })
    // Build the particle pool to match the target count.
    const targets = targetsRef.current
    const pool: Particle[] = new Array(targets.length)
    for (let i = 0; i < targets.length; i++) {
      const t = targets[i]
      // Spawn off-screen on a random angle so the reform feels like a
      // gust drawing them in.
      const a = Math.random() * Math.PI * 2
      const r = FACE_BOUNDS.w * 0.9 + Math.random() * 200
      pool[i] = {
        x: FACE_BOUNDS.w / 2 + Math.cos(a) * r,
        y: FACE_BOUNDS.h / 2 + Math.sin(a) * r,
        vx: 0,
        vy: 0,
        tx: t.x,
        ty: t.y,
        tag: t.tag,
        phase: Math.random() * Math.PI * 2,
      }
    }
    particlesRef.current = pool
    startedAtRef.current = performance.now()
  }, [targetsKey])

  // Render loop.
  useEffect(() => {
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

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const sx = e.clientX - rect.left
      const sy = e.clientY - rect.top
      // Convert click in screen space → viewBox space.
      const scale = Math.min(rect.width / FACE_BOUNDS.w, rect.height / FACE_BOUNDS.h)
      const offsetX = (rect.width - FACE_BOUNDS.w * scale) / 2
      const offsetY = (rect.height - FACE_BOUNDS.h * scale) / 2
      clickRef.current = {
        at: performance.now(),
        cx: (sx - offsetX) / scale,
        cy: (sy - offsetY) / scale,
      }
    }
    canvas.addEventListener('click', onClick)

    const tick = () => {
      raf = requestAnimationFrame(tick)
      tickRef.current++
      const particles = particlesRef.current
      const elapsed = (performance.now() - startedAtRef.current) / 1000
      const click = clickRef.current
      const clickAge = click ? (performance.now() - click.at) / 1000 : Infinity

      // Layout: fit-contain the viewBox into the canvas size.
      const rect = canvas.getBoundingClientRect()
      const scale = Math.min(rect.width / FACE_BOUNDS.w, rect.height / FACE_BOUNDS.h)
      const offsetX = (rect.width - FACE_BOUNDS.w * scale) / 2
      const offsetY = (rect.height - FACE_BOUNDS.h * scale) / 2

      // Background — slight trail effect via a translucent fill so motion
      // leaves faint streaks. Set to opaque if you want hard particles.
      ctx.fillStyle = background
      ctx.fillRect(0, 0, rect.width, rect.height)

      // Reform stiffness ramps up over the first 1.5s so the particles
      // gather rather than snap.
      const stiffness = Math.min(1, elapsed / 1.5) * 0.12
      const damping = 0.84

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const dx = p.tx - p.x
        const dy = p.ty - p.y
        // Idle drift around the target — small sin/cos lifts on each axis.
        const drift = 0.5
        const driftX = Math.cos(elapsed * 0.7 + p.phase) * drift
        const driftY = Math.sin(elapsed * 0.9 + p.phase * 1.3) * drift

        p.vx = (p.vx + dx * stiffness + driftX * 0.1) * damping
        p.vy = (p.vy + dy * stiffness + driftY * 0.1) * damping

        // Click impulse: push particles away from the click point for ~0.6s.
        if (click && clickAge < 0.6) {
          const ix = p.x - click.cx
          const iy = p.y - click.cy
          const dist = Math.sqrt(ix * ix + iy * iy) + 0.001
          // Force falls off with distance and decays over the burst window.
          const fall = Math.max(0, 1 - dist / 250)
          const decay = 1 - clickAge / 0.6
          const force = fall * decay * 18
          p.vx += (ix / dist) * force
          p.vy += (iy / dist) * force
        }

        p.x += p.vx
        p.y += p.vy

        // Draw — convert from viewBox space to screen space.
        const sx = offsetX + p.x * scale
        const sy = offsetY + p.y * scale
        ctx.fillStyle = TAG_COLOR[p.tag]
        ctx.beginPath()
        ctx.arc(sx, sy, radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('click', onClick)
    }
  }, [background, radius])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        cursor: 'crosshair',
        background,
      }}
    />
  )
}
