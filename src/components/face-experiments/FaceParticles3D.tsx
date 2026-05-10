'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { sampleFaceTargets, FACE_BOUNDS, type FaceTarget } from './sample-targets'

/* ── Tag colour palette (slightly more saturated than 2D) ─────── */

const TAG_COLOR: Record<FaceTarget['tag'], [number, number, number]> = {
  head: [0.96, 0.84, 0.74],
  hair: [0.13, 0.1, 0.09],
  glasses: [0.05, 0.06, 0.08],
  eyes: [0.18, 0.18, 0.18],
  pupils: [0.04, 0.04, 0.04],
  brows: [0.27, 0.18, 0.13],
  mouth: [0.78, 0.27, 0.23],
  pupil: [0.04, 0.04, 0.04],
}

interface ParticleState {
  // Current world position.
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  // Target world position.
  tx: number
  ty: number
  tz: number
  rgb: [number, number, number]
  phase: number
}

const TMP_OBJECT = new THREE.Object3D()

interface SceneProps {
  particlesRef: React.RefObject<ParticleState[]>
  startedAt: number
  clickRef: React.RefObject<{ at: number; x: number; y: number; z: number } | null>
  size: number
  radius: number
  count: number
}

function Scene({ particlesRef, startedAt, clickRef, size, radius, count }: SceneProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const groupRef = useRef<THREE.Group>(null)

  // Allocate per-instance colour attribute once. We read from the ref —
  // the ref's contents are mutable; the ref identity is stable.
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
      new THREE.InstancedBufferAttribute(colors, 3).setUsage(THREE.DynamicDrawUsage),
    )
  }, [particlesRef, count])

  useFrame(() => {
    const mesh = meshRef.current
    const particles = particlesRef.current
    if (!mesh || !particles) return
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
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(elapsed * 0.18) * 0.18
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
        args={[
          new THREE.SphereGeometry(1, 8, 8),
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
          count,
        ]}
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
  /** Z-jitter (depth) for target points so the face has thickness. */
  depth?: number
  className?: string
}

export default function FaceParticles3D({
  count = 1400,
  size = 4,
  radius = 0.022,
  depth = 0.22,
  className,
}: FaceParticles3DProps) {
  const particlesRef = useRef<ParticleState[]>([])
  const [particleCount, setParticleCount] = useState(0)
  const [startedAt, setStartedAt] = useState(0)
  const clickRef = useRef<{ at: number; x: number; y: number; z: number } | null>(
    null,
  )

  const targetsKey = useMemo(() => `${count}-${size}-${depth}`, [count, size, depth])

  useEffect(() => {
    const targets = sampleFaceTargets({ total: count })
    // Centre + scale viewBox into world units.
    const scale = size / Math.max(FACE_BOUNDS.w, FACE_BOUNDS.h)
    const cx = FACE_BOUNDS.w / 2
    const cy = FACE_BOUNDS.h / 2
    const pool: ParticleState[] = new Array(targets.length)
    for (let i = 0; i < targets.length; i++) {
      const t = targets[i]
      // World-space target: SVG y goes down → flip.
      const tx = (t.x - cx) * scale
      const ty = -(t.y - cy) * scale
      // Slight depth jitter, biased so hair sits behind, glasses ahead, etc.
      const baseZ =
        t.tag === 'hair'
          ? -0.4
          : t.tag === 'head'
            ? -0.15
            : t.tag === 'glasses'
              ? 0.25
              : t.tag === 'pupil' || t.tag === 'pupils'
                ? 0.1
                : 0
      const tz = baseZ * depth + (Math.random() - 0.5) * depth * 0.6
      // Spawn somewhere on a sphere around the figure for a "gust" feel.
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
        rgb: TAG_COLOR[t.tag],
        phase: Math.random() * Math.PI * 2,
      }
    }
    particlesRef.current = pool
    setParticleCount(pool.length)
    setStartedAt(performance.now())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetsKey])

  return (
    <div className={className} style={{ width: '100%', height: '100%' }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 36 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.7} />
        {particleCount > 0 && (
          <Scene
            particlesRef={particlesRef}
            count={particleCount}
            startedAt={startedAt}
            clickRef={clickRef}
            size={size}
            radius={radius}
          />
        )}
      </Canvas>
    </div>
  )
}
