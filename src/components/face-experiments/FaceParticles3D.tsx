'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import {
  rasteriseFaceTargets,
  FACE_VIEWBOX,
  type FacePixelTarget,
} from './rasterize-face'
import { silenceThreeClockDeprecation } from '@/lib/silence-three-clock-warning'

silenceThreeClockDeprecation()

/* ── Drag-rotate ─────────────────────────────────────────────── */

interface DragState {
  rotX: number
  rotY: number
  active: boolean
}

/** Clamp range for the user-driven rotation. ±30° each axis. */
const ROT_LIMIT = Math.PI / 6
const DRAG_RAD_PER_PX = 0.005

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v
}

/** Z-bias per colour bucket — gives the face physical depth.
 *  We bucket by colour because the rasterised pixels no longer carry
 *  tag info; the colour is a perfect proxy for region. */
function depthForRgb(rgb: [number, number, number]): number {
  const [r, g, b] = rgb
  // Hair / dark-1 #2B3A5E — push back.
  if (r < 0.4 && g < 0.4 && b < 0.5) return -0.9
  // Mouth / dark-2 #1A2845 — slightly behind face plane.
  if (r < 0.25 && b < 0.4 && b > 0.2) return -0.5
  // Glasses orange #E8714F — pull forward.
  if (r > 0.8 && g < 0.55 && b < 0.45) return 0.7
  // Eye whites #F0FBFA — at face plane plus a hair.
  if (r > 0.9 && g > 0.9 && b > 0.9) return 0.25
  // Shadow-1 #3D8882 — deepest shadow, sits back.
  if (r < 0.35 && g > 0.45 && b > 0.45) return -0.15
  // Shadow-3 #4CB89A — contour detail, slightly forward of main face.
  if (r < 0.4 && g > 0.65 && b > 0.55) return 0.05
  // Default (main face #62C4A8).
  return 0
}

interface ParticleState {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  tx: number
  ty: number
  tz: number
  rgb: [number, number, number]
  phase: number
}

const TMP_OBJECT = new THREE.Object3D()

interface SceneProps {
  particlesRef: React.RefObject<ParticleState[]>
  count: number
  startedAt: number
  clickRef: React.RefObject<{
    at: number
    x: number
    y: number
    z: number
  } | null>
  dragRef: React.RefObject<DragState>
  size: number
  radius: number
  onFirstFrame?: () => void
}

function Scene({
  particlesRef,
  count,
  startedAt,
  clickRef,
  dragRef,
  size,
  radius,
  onFirstFrame,
}: SceneProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  // Frames rendered so far — the 2nd useFrame runs after the first render
  // (shader compile + first draw) has actually completed.
  const framesRef = useRef(0)
  const groupRef = useRef<THREE.Group>(null)

  // Created once. Inline `new` objects in `args` made R3F rebuild the mesh
  // on every render, dropping the per-dot colour attribute (→ all black).
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 8, 8), [])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
                  attribute vec3 aDotColor;
                  varying vec3 vColor;
                  void main() {
                    vColor = aDotColor;
                    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
                  }
                `,
        fragmentShader: /* glsl */ `
                  varying vec3 vColor;
                  void main() { gl_FragColor = vec4(vColor, 1.0); }
                `,
      }),
    [],
  )
  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useEffect(() => {
    const mesh = meshRef.current
    const particles = particlesRef.current
    if (!mesh || !particles) return
    const colors = new Float32Array(particles.length * 3)
    for (let i = 0; i < particles.length; i++) {
      const c = particles[i].rgb
      colors[i * 3] = c[0]
      colors[i * 3 + 1] = c[1]
      colors[i * 3 + 2] = c[2]
    }
    mesh.geometry.setAttribute(
      'aDotColor',
      new THREE.InstancedBufferAttribute(colors, 3).setUsage(
        THREE.DynamicDrawUsage,
      ),
    )
  }, [particlesRef, count, geometry])

  useFrame(() => {
    const mesh = meshRef.current
    const particles = particlesRef.current
    if (!mesh || !particles) return
    if (framesRef.current < 2 && ++framesRef.current === 2) onFirstFrame?.()
    const elapsed = (performance.now() - startedAt) / 1000
    const stiffness = Math.min(1, elapsed / 1.6) * 0.1
    const damping = 0.86
    const click = clickRef.current
    const clickAge = click ? (performance.now() - click.at) / 1000 : Infinity

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      const dx = p.tx - p.x
      const dy = p.ty - p.y
      const dz = p.tz - p.z
      const drift = 0.005
      const dxr = Math.cos(elapsed * 0.7 + p.phase) * drift
      const dyr = Math.sin(elapsed * 0.9 + p.phase * 1.3) * drift
      const dzr = Math.cos(elapsed * 0.5 + p.phase * 0.6) * drift
      p.vx = (p.vx + dx * stiffness + dxr) * damping
      p.vy = (p.vy + dy * stiffness + dyr) * damping
      p.vz = (p.vz + dz * stiffness + dzr) * damping

      if (click && clickAge < 0.7) {
        const ix = p.x - click.x
        const iy = p.y - click.y
        const iz = p.z - click.z
        const dist = Math.sqrt(ix * ix + iy * iy + iz * iz) + 0.001
        const fall = Math.max(0, 1 - dist / (size * 0.55))
        const decay = 1 - clickAge / 0.7
        const force = fall * decay * 0.7
        p.vx += (ix / dist) * force
        p.vy += (iy / dist) * force
        p.vz += (iz / dist) * force
      }

      p.x += p.vx
      p.y += p.vy
      p.z += p.vz

      TMP_OBJECT.position.set(p.x, p.y, p.z)
      TMP_OBJECT.scale.setScalar(radius)
      TMP_OBJECT.updateMatrix()
      mesh.setMatrixAt(i, TMP_OBJECT.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true

    // Drag-driven rotation, clamped to ±30°. When idle, drift back toward
    // a slow auto-yaw so the face never sits perfectly still.
    const group = groupRef.current
    const drag = dragRef.current
    if (group) {
      if (!drag.active) {
        const autoY = Math.sin(elapsed * 0.18) * 0.18
        drag.rotY += (autoY - drag.rotY) * 0.04
        drag.rotX += -drag.rotX * 0.04
      }
      drag.rotX = clamp(drag.rotX, -ROT_LIMIT, ROT_LIMIT)
      drag.rotY = clamp(drag.rotY, -ROT_LIMIT, ROT_LIMIT)
      group.rotation.x = drag.rotX
      group.rotation.y = drag.rotY
    }
  })

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    clickRef.current = {
      at: performance.now(),
      x: e.point.x,
      y: e.point.y,
      z: e.point.z,
    }
  }

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={meshRef}
        args={[geometry, material, count]}
        frustumCulled={false}
        onPointerDown={handlePointerDown}
      />
    </group>
  )
}

export interface FaceParticles3DProps {
  count?: number
  /** World size of the face's longest axis. */
  size?: number
  /** Particle world-radius. */
  radius?: number
  /** Z-jitter scale on top of the per-region depth bias. */
  depth?: number
  /** Inner rasterise resolution. Higher = more candidate pixels. */
  rasterSize?: number
  className?: string
  /** Called once, after the first frame of particles has rendered. */
  onReady?: () => void
}

export default function FaceParticles3D({
  count = 6000,
  // Sized to feel ~30% larger than the dotty (2D) face — gives spacey more
  // presence so it reads as a proper hero piece. Camera vertical view at
  // z=5, fov=36° is ~3.25 world units; size 3.25 nearly fills the frame
  // height. The wider frame area is fine because the SVG content is
  // narrower than the viewBox in the horizontal extremes.
  size = 3.25,
  radius = 0.012,
  depth = 0.4,
  rasterSize = 720,
  className,
  onReady,
}: FaceParticles3DProps) {
  const particlesRef = useRef<ParticleState[]>([])
  const [particleCount, setParticleCount] = useState(0)
  const [startedAt, setStartedAt] = useState(0)

  // Pause the WebGL render loop when the canvas scrolls off screen.
  const wrapRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(true)
  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: '200px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const clickRef = useRef<{
    at: number
    x: number
    y: number
    z: number
  } | null>(null)
  const dragRef = useRef<DragState>({ rotX: 0, rotY: 0, active: false })

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      // Don't fight the canvas's own onPointerDown click-impulse — give the
      // user a moment of "drag intent" before we commit. Easiest version:
      // arm drag immediately and let the click-impulse fire on its own.
      e.currentTarget.setPointerCapture(e.pointerId)
      dragRef.current.active = true
    },
    [],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current
      if (!drag.active) return
      drag.rotY = clamp(
        drag.rotY + e.movementX * DRAG_RAD_PER_PX,
        -ROT_LIMIT,
        ROT_LIMIT,
      )
      drag.rotX = clamp(
        drag.rotX + e.movementY * DRAG_RAD_PER_PX,
        -ROT_LIMIT,
        ROT_LIMIT,
      )
    },
    [],
  )

  const handlePointerEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
      dragRef.current.active = false
    },
    [],
  )

  const targetsKey = useMemo(
    () => `${count}-${size}-${depth}-${rasterSize}`,
    [count, size, depth, rasterSize],
  )

  useEffect(() => {
    let cancelled = false
    async function init() {
      const targets: FacePixelTarget[] = await rasteriseFaceTargets({
        size: rasterSize,
        count,
      })
      if (cancelled) return
      const scale = size / Math.max(FACE_VIEWBOX.w, FACE_VIEWBOX.h)
      const cx = FACE_VIEWBOX.w / 2
      const cy = FACE_VIEWBOX.h / 2
      const pool: ParticleState[] = new Array(targets.length)
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i]
        const tx = (t.x - cx) * scale
        const ty = -(t.y - cy) * scale
        const tz =
          depthForRgb(t.rgb) * depth + (Math.random() - 0.5) * depth * 0.25
        const a = Math.random() * Math.PI * 2
        const b = Math.acos(2 * Math.random() - 1)
        const r = size * 0.9 + Math.random() * size * 0.4
        pool[i] = {
          x: Math.cos(a) * Math.sin(b) * r,
          y: Math.cos(b) * r,
          z: Math.sin(a) * Math.sin(b) * r,
          vx: 0,
          vy: 0,
          vz: 0,
          tx,
          ty,
          tz,
          rgb: t.rgb,
          phase: Math.random() * Math.PI * 2,
        }
      }
      particlesRef.current = pool
      setParticleCount(pool.length)
      setStartedAt(performance.now())
    }
    init()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetsKey])

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        cursor: 'grab',
        touchAction: 'none',
        background: 'transparent',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <Canvas
        frameloop={active ? 'always' : 'never'}
        camera={{ position: [0, 0, 5], fov: 36 }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        {particleCount > 0 && (
          <Scene
            particlesRef={particlesRef}
            count={particleCount}
            startedAt={startedAt}
            clickRef={clickRef}
            dragRef={dragRef}
            size={size}
            radius={radius}
            onFirstFrame={onReady}
          />
        )}
      </Canvas>
    </div>
  )
}
