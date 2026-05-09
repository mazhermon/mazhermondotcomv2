'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import styles from './LifeFigure.module.css'

/* ── Shape data ───────────────────────────────────────────────── */

interface ShapeData {
  vertices: [number, number, number][]
  edges: [number, number][]
  adjacency: number[][]
}

function buildTorusKnotShape(): ShapeData {
  const geometry = new THREE.TorusKnotGeometry(0.62, 0.18, 40, 4, 3, 2)
  const positions = geometry.attributes.position
  const indexAttr = geometry.index
  const tolerance = 0.0001

  const uniqueVerts: [number, number, number][] = []
  const indexMap: number[] = new Array(positions.count)

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = positions.getY(i)
    const z = positions.getZ(i)
    let found = -1
    for (let j = 0; j < uniqueVerts.length; j++) {
      const v = uniqueVerts[j]
      if (
        Math.abs(v[0] - x) < tolerance &&
        Math.abs(v[1] - y) < tolerance &&
        Math.abs(v[2] - z) < tolerance
      ) {
        found = j
        break
      }
    }
    if (found >= 0) indexMap[i] = found
    else {
      indexMap[i] = uniqueVerts.length
      uniqueVerts.push([x, y, z])
    }
  }

  const triangleCount = indexAttr ? indexAttr.count : positions.count
  const getTriIndex = (i: number) =>
    indexAttr ? indexMap[indexAttr.getX(i)] : indexMap[i]

  const edgeSet = new Set<string>()
  for (let i = 0; i < triangleCount; i += 3) {
    const a = getTriIndex(i)
    const b = getTriIndex(i + 1)
    const c = getTriIndex(i + 2)
    const addEdge = (x: number, y: number) => {
      if (x === y) return
      edgeSet.add(x < y ? `${x}-${y}` : `${y}-${x}`)
    }
    addEdge(a, b)
    addEdge(b, c)
    addEdge(c, a)
  }

  const edges: [number, number][] = []
  edgeSet.forEach((key) => {
    const [a, b] = key.split('-').map(Number)
    edges.push([a, b])
  })

  const adjacency: number[][] = Array.from({ length: uniqueVerts.length }, () => [])
  for (const [a, b] of edges) {
    adjacency[a].push(b)
    adjacency[b].push(a)
  }

  geometry.dispose()
  return { vertices: uniqueVerts, edges, adjacency }
}

/* ── Palette ──────────────────────────────────────────────────── */

interface PaletteEntry {
  rgb: [number, number, number]
  freq: number
  label: string
}

// Rainbow → C major scale ascending, leaving room above for merge harmonies.
const PALETTE: PaletteEntry[] = [
  { rgb: [0.95, 0.28, 0.32], freq: 261.63, label: 'red' },
  { rgb: [0.97, 0.56, 0.22], freq: 293.66, label: 'orange' },
  { rgb: [0.96, 0.83, 0.28], freq: 329.63, label: 'yellow' },
  { rgb: [0.45, 0.83, 0.42], freq: 349.23, label: 'green' },
  { rgb: [0.32, 0.78, 0.86], freq: 392.00, label: 'cyan' },
  { rgb: [0.42, 0.55, 0.95], freq: 440.00, label: 'blue' },
  { rgb: [0.78, 0.45, 0.92], freq: 493.88, label: 'magenta' },
]

const PALETTE_LEN = PALETTE.length
const MAX_GEN = 3
const SIZE_PER_GEN = [0.022, 0.034, 0.052, 0.078]
const MAX_DOTS = 220
// Travel speed is faster for smaller dots (high surface area : mass).
const SPEED_PER_GEN = [0.46, 0.34, 0.24, 0.16]

/* ── Dot state ────────────────────────────────────────────────── */

interface Dot {
  id: number
  alive: boolean
  baseIdx: number | null // null = mixed (no longer pure)
  rgb: [number, number, number]
  gen: number
  size: number
  speed: number
  current: number
  next: number
  t: number
  cooldown: number // frames before this dot can collide again (post spawn)
}

let DOT_ID = 1

function makeDot(
  baseIdx: number | null,
  rgb: [number, number, number],
  gen: number,
  vertexCount: number,
  adjacency: number[][],
  cooldown = 0,
): Dot {
  const current = Math.floor(Math.random() * vertexCount)
  const neighbors = adjacency[current]
  const next = neighbors[Math.floor(Math.random() * neighbors.length)] ?? current
  return {
    id: DOT_ID++,
    alive: true,
    baseIdx,
    rgb,
    gen,
    size: SIZE_PER_GEN[gen],
    speed: SPEED_PER_GEN[gen],
    current,
    next,
    t: Math.random(),
    cooldown,
  }
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
): [number, number, number] {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
}

/* ── Audio ────────────────────────────────────────────────────── */

class LifeAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private last = 0

  private ensure() {
    if (this.ctx) return this.ctx
    const AC =
      typeof window !== 'undefined'
        ? (window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext)
        : null
    if (!AC) return null
    this.ctx = new AC()
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.18
    this.master.connect(this.ctx.destination)
    return this.ctx
  }

  private throttle(minGapMs = 28) {
    const now = performance.now()
    if (now - this.last < minGapMs) return false
    this.last = now
    return true
  }

  merge(freqA: number, freqB: number) {
    const ctx = this.ensure()
    if (!ctx || !this.master || !this.throttle()) return
    const t0 = ctx.currentTime
    const playPartial = (
      f: number,
      gain: number,
      attack: number,
      decay: number,
    ) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = f
      g.gain.setValueAtTime(0, t0)
      g.gain.linearRampToValueAtTime(gain, t0 + attack)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay)
      osc.connect(g).connect(this.master!)
      osc.start(t0)
      osc.stop(t0 + attack + decay + 0.05)
    }
    // Two notes + sum tone — chord-of-light feel.
    playPartial(freqA, 0.5, 0.005, 0.35)
    playPartial(freqB, 0.4, 0.005, 0.45)
    playPartial((freqA + freqB) * 0.5, 0.25, 0.04, 0.6)
  }

  shatter(freq: number) {
    const ctx = this.ensure()
    if (!ctx || !this.master || !this.throttle(40)) return
    const t0 = ctx.currentTime
    // Quick descending arpeggio across full palette — dots flying out.
    const ratios = [2, 1.5, 1.25, 1, 0.84, 0.71, 0.59]
    ratios.forEach((r, i) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = freq * r
      const start = t0 + i * 0.018
      g.gain.setValueAtTime(0, start)
      g.gain.linearRampToValueAtTime(0.18, start + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.16)
      osc.connect(g).connect(this.master!)
      osc.start(start)
      osc.stop(start + 0.18)
    })
  }

  clickBreak() {
    const ctx = this.ensure()
    if (!ctx || !this.master || !this.throttle(20)) return
    const t0 = ctx.currentTime
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    osc.type = 'square'
    osc.frequency.setValueAtTime(180, t0)
    osc.frequency.exponentialRampToValueAtTime(60, t0 + 0.18)
    filter.type = 'lowpass'
    filter.frequency.value = 900
    g.gain.setValueAtTime(0, t0)
    g.gain.linearRampToValueAtTime(0.32, t0 + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22)
    osc.connect(filter).connect(g).connect(this.master!)
    osc.start(t0)
    osc.stop(t0 + 0.25)
  }

  resume() {
    const ctx = this.ensure()
    if (ctx && ctx.state === 'suspended') ctx.resume()
  }
}

/* ── Sim ──────────────────────────────────────────────────────── */

interface SimProps {
  shape: ShapeData
  audio: LifeAudio
  initialDotCount: number
  onPopulationChange: (n: number) => void
}

function Sim({ shape, audio, initialDotCount, onPopulationChange }: SimProps) {
  const meshRefs = useRef<Map<number, THREE.Object3D>>(new Map())
  const groupRef = useRef<THREE.Group>(null)
  const [visibleDots, setVisibleDots] = useState<Dot[]>(() => {
    const dots: Dot[] = []
    for (let i = 0; i < initialDotCount; i++) {
      const baseIdx = Math.floor(Math.random() * PALETTE_LEN)
      dots.push(
        makeDot(
          baseIdx,
          PALETTE[baseIdx].rgb,
          0,
          shape.vertices.length,
          shape.adjacency,
        ),
      )
    }
    return dots
  })
  const dotsRef = useRef<Dot[]>(visibleDots)

  // Report initial population. Single-shot — Sim remounts on reset via key.
  useEffect(() => {
    onPopulationChange(dotsRef.current.length)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Per-frame update.
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05) // clamp for tab-switch jumps
    const dots = dotsRef.current
    let topologyChanged = false
    const verts = shape.vertices
    const adjacency = shape.adjacency

    // 1. Advance positions, compute world positions.
    const positions: [number, number, number][] = new Array(dots.length)
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      if (!d.alive) continue
      d.t += d.speed * dt
      while (d.t >= 1) {
        d.t -= 1
        d.current = d.next
        const neighbors = adjacency[d.current]
        // Avoid immediate backtrack when possible.
        let pick = neighbors[Math.floor(Math.random() * neighbors.length)]
        if (neighbors.length > 1) {
          let tries = 0
          while (pick === d.current && tries < 4) {
            pick = neighbors[Math.floor(Math.random() * neighbors.length)]
            tries++
          }
        }
        d.next = pick
      }
      if (d.cooldown > 0) d.cooldown--
      const a = verts[d.current]
      const b = verts[d.next]
      const x = a[0] + (b[0] - a[0]) * d.t
      const y = a[1] + (b[1] - a[1]) * d.t
      const z = a[2] + (b[2] - a[2]) * d.t
      positions[i] = [x, y, z]
    }

    // 2. Collision detection — O(n²) is fine at our cap.
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i]
      if (!a.alive || a.cooldown > 0) continue
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j]
        if (!b.alive || b.cooldown > 0) continue
        const pa = positions[i]
        const pb = positions[j]
        const dx = pa[0] - pb[0]
        const dy = pa[1] - pb[1]
        const dz = pa[2] - pb[2]
        const distSq = dx * dx + dy * dy + dz * dz
        const r = a.size + b.size
        if (distSq > r * r) continue

        // Same pure base → shatter.
        if (
          a.baseIdx !== null &&
          b.baseIdx !== null &&
          a.baseIdx === b.baseIdx
        ) {
          a.alive = false
          b.alive = false
          spawnShatter(dots, shape)
          audio.shatter(PALETTE[a.baseIdx].freq)
          topologyChanged = true
          break
        }

        // Different (or one already mixed) → merge into bigger dot.
        const newGen = Math.min(MAX_GEN, Math.max(a.gen, b.gen) + 1)
        const newRgb = mixRgb(a.rgb, b.rgb)
        const freqA =
          a.baseIdx !== null ? PALETTE[a.baseIdx].freq : 220 + a.gen * 60
        const freqB =
          b.baseIdx !== null ? PALETTE[b.baseIdx].freq : 220 + b.gen * 60
        a.alive = false
        b.alive = false
        const baseIdx =
          a.baseIdx === b.baseIdx ? a.baseIdx : null // stays mixed otherwise
        const merged = makeDot(
          baseIdx,
          newRgb,
          newGen,
          verts.length,
          adjacency,
          12,
        )
        // Position merged dot at midpoint by snapping to nearer endpoint.
        const useFromA = a.t < b.t
        merged.current = useFromA ? a.current : b.current
        merged.next = useFromA ? a.next : b.next
        merged.t = (a.t + b.t) / 2
        dots.push(merged)
        audio.merge(freqA, freqB)
        topologyChanged = true
        break
      }
    }

    // 3. Compact dead dots (cheap when most are alive).
    for (let i = dots.length - 1; i >= 0; i--) {
      if (!dots[i].alive) {
        dots.splice(i, 1)
        topologyChanged = true
      }
    }

    // 4. Cap population — old big dots die first when overflowing.
    if (dots.length > MAX_DOTS) {
      dots.sort((x, y) => y.gen - x.gen || y.id - x.id)
      dots.length = MAX_DOTS
      topologyChanged = true
    }

    // 5. Update mesh positions directly via per-dot refs.
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i]
      const m = meshRefs.current.get(d.id)
      if (!m) continue
      const p = i < positions.length ? positions[i] : null
      let px: number, py: number, pz: number
      if (p) {
        ;[px, py, pz] = p
      } else {
        const va = verts[d.current]
        const vb = verts[d.next]
        px = va[0] + (vb[0] - va[0]) * d.t
        py = va[1] + (vb[1] - va[1]) * d.t
        pz = va[2] + (vb[2] - va[2]) * d.t
      }
      m.position.set(px, py, pz)
    }

    if (topologyChanged) {
      onPopulationChange(dots.length)
      setVisibleDots(dots.slice())
    }

    // Slow rotation of the whole figure for atmosphere.
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.18
      groupRef.current.rotation.x += dt * 0.05
    }
  })

  const handleDotClick = useCallback(
    (dotId: number) => {
      audio.resume()
      const dots = dotsRef.current
      const dot = dots.find((d) => d.id === dotId)
      if (!dot || !dot.alive) return
      const targetGen = Math.max(0, dot.gen - 1)
      const pieces = 2 + Math.floor(Math.random() * 2) // 2 or 3
      const verts = shape.vertices
      const adjacency = shape.adjacency
      dot.alive = false
      audio.clickBreak()
      const neighbors = adjacency[dot.current]
      for (let k = 0; k < pieces; k++) {
        const baseIdx =
          dot.baseIdx !== null
            ? dot.baseIdx
            : Math.floor(Math.random() * PALETTE_LEN)
        const piece = makeDot(
          baseIdx,
          PALETTE[baseIdx].rgb,
          targetGen,
          verts.length,
          adjacency,
          10,
        )
        piece.current = dot.current
        piece.next =
          neighbors[
            (k + Math.floor(Math.random() * neighbors.length)) %
              neighbors.length
          ] ?? dot.current
        piece.t = 0
        dots.push(piece)
      }
      setVisibleDots(dots.slice())
    },
    [audio, shape],
  )

  const sphereGeom = useMemo(() => new THREE.SphereGeometry(1, 14, 14), [])

  return (
    <group ref={groupRef}>
      {shape.edges.map(([a, b], i) => (
        <Line
          key={i}
          points={[shape.vertices[a], shape.vertices[b]]}
          color="#3d5278"
          lineWidth={0.9}
          transparent
          opacity={0.75}
        />
      ))}
      {visibleDots.map((d) => (
        <DotMesh
          key={d.id}
          dot={d}
          geometry={sphereGeom}
          onSelect={handleDotClick}
          registerRef={(el) => {
            if (el) meshRefs.current.set(d.id, el)
            else meshRefs.current.delete(d.id)
          }}
        />
      ))}
    </group>
  )
}

interface DotMeshProps {
  dot: Dot
  geometry: THREE.SphereGeometry
  onSelect: (id: number) => void
  registerRef: (el: THREE.Object3D | null) => void
}

function DotMesh({ dot, geometry, onSelect, registerRef }: DotMeshProps) {
  // Bigger generations get a translucent halo so they read as 'heavier'.
  const halo = dot.gen >= 1
  return (
    <group
      ref={registerRef}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(dot.id)
      }}
    >
      <mesh geometry={geometry} scale={dot.size}>
        <meshBasicMaterial
          color={[dot.rgb[0], dot.rgb[1], dot.rgb[2]]}
          toneMapped={false}
        />
      </mesh>
      {halo && (
        <mesh geometry={geometry} scale={dot.size * 1.7}>
          <meshBasicMaterial
            color={[dot.rgb[0], dot.rgb[1], dot.rgb[2]]}
            transparent
            opacity={0.18}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  )
}

function spawnShatter(dots: Dot[], shape: ShapeData) {
  for (let i = 0; i < PALETTE_LEN; i++) {
    const piece = makeDot(
      i,
      PALETTE[i].rgb,
      0,
      shape.vertices.length,
      shape.adjacency,
      6,
    )
    dots.push(piece)
  }
}

/* ── Public component ─────────────────────────────────────────── */

export interface LifeFigureProps {
  initialDotCount?: number
  className?: string
  onPopulationChange?: (n: number) => void
  resetSignal?: number
}

export default function LifeFigure({
  initialDotCount = 14,
  className,
  onPopulationChange,
  resetSignal = 0,
}: LifeFigureProps) {
  const shape = useMemo(() => buildTorusKnotShape(), [])
  const audio = useMemo(() => new LifeAudio(), [])
  const [, setPop] = useState(initialDotCount)
  const handlePop = useCallback(
    (n: number) => {
      setPop(n)
      onPopulationChange?.(n)
    },
    [onPopulationChange],
  )

  return (
    <div className={`${styles.root}${className ? ` ${className}` : ''}`}>
      <Canvas
        camera={{ position: [0, 0, 3.4], fov: 38 }}
        dpr={[1, 2]}
        onPointerDown={() => audio.resume()}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[2, 3, 4]} intensity={0.7} />
        <directionalLight position={[-3, -2, -1]} intensity={0.25} color="#88aaff" />
        <Sim
          key={resetSignal}
          shape={shape}
          audio={audio}
          initialDotCount={initialDotCount}
          onPopulationChange={handlePop}
        />
      </Canvas>
    </div>
  )
}
