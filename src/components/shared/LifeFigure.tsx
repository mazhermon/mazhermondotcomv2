'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { silenceThreeClockDeprecation } from '@/lib/silence-three-clock-warning'
import styles from './LifeFigure.module.css'
import { pauseWhenHidden } from '@/lib/pause-audio-when-hidden'
import { hitRadius, nearestWithin, piecesForBreak } from '@/lib/dot-hit'

silenceThreeClockDeprecation()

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

  const adjacency: number[][] = Array.from(
    { length: uniqueVerts.length },
    () => [],
  )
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
  label: string
}

// Pure rainbow palette. Sound is decoupled — see SOUND_THEMES below.
const PALETTE: PaletteEntry[] = [
  { rgb: [0.95, 0.28, 0.32], label: 'red' },
  { rgb: [0.97, 0.56, 0.22], label: 'orange' },
  { rgb: [0.96, 0.83, 0.28], label: 'yellow' },
  { rgb: [0.45, 0.83, 0.42], label: 'green' },
  { rgb: [0.32, 0.78, 0.86], label: 'cyan' },
  { rgb: [0.42, 0.55, 0.95], label: 'blue' },
  { rgb: [0.78, 0.45, 0.92], label: 'magenta' },
]

const PALETTE_LEN = PALETTE.length

export interface SoundTheme {
  id: string
  label: string
  description: string
  /** One frequency per palette slot (7 entries). */
  freqs: number[]
}

export const SOUND_THEMES: SoundTheme[] = [
  {
    id: 'c-major',
    label: 'C major',
    description: 'Bright, conventional — the default scale.',
    freqs: [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88],
  },
  {
    id: 'pentatonic',
    label: 'Pentatonic',
    description: 'No semitone clashes — settles into harmony fast.',
    freqs: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
  },
  {
    id: 'lydian',
    label: 'Lydian',
    description: 'Cinematic, dreamy — that raised 4th.',
    freqs: [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88],
  },
  {
    id: 'hirajoshi',
    label: 'Hirajoshi',
    description: 'Japanese mode — haunting and sparse.',
    freqs: [220.0, 246.94, 261.63, 329.63, 349.23, 440.0, 493.88],
  },
  {
    id: 'whole-tone',
    label: 'Whole tone',
    description: 'Equal whole-step climb — Debussy-esque drift.',
    freqs: [261.63, 293.66, 329.63, 369.99, 415.3, 466.16, 523.25],
  },
  {
    id: 'minor-pentatonic',
    label: 'Minor pentatonic',
    description: 'Bluesy, melancholic.',
    freqs: [261.63, 311.13, 349.23, 392.0, 466.16, 523.25, 622.25],
  },
]

const DEFAULT_THEME_ID = SOUND_THEMES[0].id
const MAX_GEN = 3
const SIZE_PER_GEN = [0.022, 0.034, 0.052, 0.078]
const MAX_DOTS = 500
const SHATTER_PIECES = 4 // pieces spawned per same-colour collision
// Travel speed is faster for smaller dots (high surface area : mass).
const SPEED_PER_GEN = [0.46, 0.34, 0.24, 0.16]
const MERGE_SHAKE_DURATION = 0.45 // seconds after merge during which dot wobbles
const SPLIT_BOOST_DURATION = 0.55 // seconds of speed boost after a split
const SPLIT_BOOST_MULT = 3.2 // peak multiplier on speed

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
  shake: number // seconds of merge-wobble remaining
  boost: number // seconds of speed boost remaining (after split)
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
  const next =
    neighbors[Math.floor(Math.random() * neighbors.length)] ?? current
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
    shake: 0,
    boost: 0,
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
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
        : null
    if (!AC) return null
    this.ctx = pauseWhenHidden(new AC())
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

  /** Map dot generation (0 = smallest, MAX_GEN = biggest) to an octave
   *  multiplier — smaller dots speak higher, bigger dots speak lower. */
  private octaveForGen(gen: number): number {
    // gen 0 → 2x, gen 1 → 1x, gen 2 → 0.5x, gen 3 → 0.25x
    return 2 ** (1 - Math.max(0, Math.min(MAX_GEN, gen)))
  }

  merge(freqA: number, freqB: number, genA = 1, genB = 1) {
    const ctx = this.ensure()
    if (!ctx || !this.master || !this.throttle()) return
    const t0 = ctx.currentTime
    const fA = freqA * this.octaveForGen(genA)
    const fB = freqB * this.octaveForGen(genB)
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
    playPartial(fA, 0.5, 0.005, 0.35)
    playPartial(fB, 0.4, 0.005, 0.45)
    playPartial((fA + fB) * 0.5, 0.25, 0.04, 0.6)
  }

  shatter(freq: number, gen = 1) {
    const ctx = this.ensure()
    if (!ctx || !this.master || !this.throttle(60)) return
    const t0 = ctx.currentTime
    // Three notes only — keeps the arpeggio readable without flooding the
    // audio graph during cascade events.
    const base = freq * this.octaveForGen(gen)
    const ratios = [2, 1.5, 1]
    for (let i = 0; i < ratios.length; i++) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = base * ratios[i]
      const start = t0 + i * 0.022
      g.gain.setValueAtTime(0, start)
      g.gain.linearRampToValueAtTime(0.2, start + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.18)
      osc.connect(g).connect(this.master!)
      osc.start(start)
      osc.stop(start + 0.2)
    }
  }

  clickBreak(gen = 1) {
    const ctx = this.ensure()
    if (!ctx || !this.master || !this.throttle(20)) return
    const t0 = ctx.currentTime
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    osc.type = 'square'
    const oct = this.octaveForGen(gen)
    osc.frequency.setValueAtTime(180 * oct, t0)
    osc.frequency.exponentialRampToValueAtTime(60 * oct, t0 + 0.18)
    filter.type = 'lowpass'
    filter.frequency.value = 900 * Math.max(1, oct)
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

class SilentAudio extends LifeAudio {
  merge() {}
  shatter() {}
  clickBreak() {}
  resume() {}
}

/* ── Drag rotation ────────────────────────────────────────────── */

/** Break the dot nearest a tap at (x, y) px inside the canvas. */
type TapBreaker = (x: number, y: number) => void

interface DragRotation {
  rotX: number
  rotY: number
  active: boolean
  bonusVelX: number
  bonusVelY: number
  lastMoveTime: number
  lastDx: number
  lastDy: number
}

const DRAG_RAD_PER_PX = 0.005
const THROW_GAIN = 1.6
const TAP_SLOP_PX = 8 // a press that moves less than this is a tap
const THROW_MAX = 6
const AUTO_ROT_Y = 0.18 // base angular velocity when idle
const AUTO_ROT_X = 0.05

/* ── Sim ──────────────────────────────────────────────────────── */

const TMP_OBJECT = new THREE.Object3D()
// Reused per-frame scratch buffers so the hot loops don't allocate.
const POSITIONS = new Float32Array(MAX_DOTS * 3)
// Edge-bucket linked list: head[edgeKey] points to a dot index, next[idx]
// points to the next dot in the same bucket. Reset each frame by writing -1
// to entries we touched.
const BUCKET_NEXT = new Int32Array(MAX_DOTS)

interface SimProps {
  shape: ShapeData
  audio: LifeAudio
  initialDotCount: number
  onPopulationChange: (n: number) => void
  dragRef: React.RefObject<DragRotation>
  tapRef: React.RefObject<TapBreaker | null>
  themeFreqs: number[]
  lineColor: string
  lineOpacity: number
}

function Sim({
  shape,
  audio,
  initialDotCount,
  onPopulationChange,
  dragRef,
  tapRef,
  themeFreqs,
  lineColor,
  lineOpacity,
}: SimProps) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const bucketHead = useRef(new Map<number, number>()).current
  // dot id occupying each slot, used by click handlers.
  const slotDotId = useRef<Array<number>>(Array(MAX_DOTS).fill(-1))
  const dotsRef = useRef<Dot[]>(
    (() => {
      const dots: Dot[] = []
      for (let i = 0; i < initialDotCount; i++) {
        // Intentional one-time random seed for the starting palette. This
        // runs once in a client-only (`'use client'`) canvas ref initializer
        // with no SSR/DOM hydration surface, so the purity rule is a false
        // positive here.
        // eslint-disable-next-line react-hooks/purity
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
    })(),
  )

  // Honour prefers-reduced-motion: freeze the idle auto-spin (user drag/throw
  // still works). WCAG 2.2.2, and it stops continuous GPU/CPU churn for users
  // who opt out of motion.
  const reducedMotionRef = useRef(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = mq.matches
    const onChange = () => {
      reducedMotionRef.current = mq.matches
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Report initial population + allocate per-instance attributes.
  useEffect(() => {
    onPopulationChange(dotsRef.current.length)
    const mesh = meshRef.current
    if (mesh) {
      // Custom per-instance colour attribute so we don't fight Three's
      // built-in instanceColor / USE_INSTANCING_COLOR shader path.
      const colors = new Float32Array(MAX_DOTS * 3)
      const attr = new THREE.InstancedBufferAttribute(colors, 3)
      attr.setUsage(THREE.DynamicDrawUsage)
      mesh.geometry.setAttribute('aDotColor', attr)
      // Park every instance off-camera at scale 0 so the first frame
      // doesn't flash a wall of identity-matrix unit spheres.
      const tmp = new THREE.Object3D()
      tmp.position.set(0, 0, -1000)
      tmp.scale.setScalar(0)
      tmp.updateMatrix()
      for (let i = 0; i < MAX_DOTS; i++) {
        mesh.setMatrixAt(i, tmp.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Per-frame update.
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05) // clamp for tab-switch jumps
    const dots = dotsRef.current
    let topologyChanged = false
    const verts = shape.vertices
    const adjacency = shape.adjacency

    // 1. Advance positions, compute world positions into shared POSITIONS buffer.
    const dotCount = Math.min(dots.length, MAX_DOTS)
    for (let i = 0; i < dotCount; i++) {
      const d = dots[i]
      if (!d.alive) continue
      let mult = 1
      if (d.boost > 0) {
        mult += (d.boost / SPLIT_BOOST_DURATION) * (SPLIT_BOOST_MULT - 1)
        d.boost = Math.max(0, d.boost - dt)
      }
      d.t += d.speed * mult * dt
      while (d.t >= 1) {
        d.t -= 1
        d.current = d.next
        const neighbors = adjacency[d.current]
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
      if (d.shake > 0) d.shake = Math.max(0, d.shake - dt)
      const a = verts[d.current]
      const b = verts[d.next]
      POSITIONS[i * 3] = a[0] + (b[0] - a[0]) * d.t
      POSITIONS[i * 3 + 1] = a[1] + (b[1] - a[1]) * d.t
      POSITIONS[i * 3 + 2] = a[2] + (b[2] - a[2]) * d.t
    }

    // 2. Collision detection — edge-bucketed via reusable linked-list arrays.
    // BUCKET_NEXT[i] = next dot index in the same bucket (-1 if last).
    // bucketHead is a Map<edgeKey, dotIndex> reused via .clear().
    bucketHead.clear()
    const vertCount = verts.length
    for (let i = 0; i < dotCount; i++) {
      const d = dots[i]
      if (!d.alive) {
        BUCKET_NEXT[i] = -1
        continue
      }
      const lo = d.current < d.next ? d.current : d.next
      const hi = d.current < d.next ? d.next : d.current
      const key = lo * vertCount + hi
      const head = bucketHead.get(key)
      if (head === undefined) {
        bucketHead.set(key, i)
        BUCKET_NEXT[i] = -1
      } else {
        BUCKET_NEXT[i] = head
        bucketHead.set(key, i)
      }
    }

    // Walk each bucket's linked list directly (no intermediate array).
    // Outer cursor `i` walks the bucket; inner cursor `j` checks pairs (i, j)
    // where j comes after i in the list. No allocation per bucket.
    for (const headIdx of bucketHead.values()) {
      for (let i = headIdx; i !== -1; i = BUCKET_NEXT[i]) {
        const a = dots[i]
        if (!a.alive || a.cooldown > 0) continue
        for (let j = BUCKET_NEXT[i]; j !== -1; j = BUCKET_NEXT[j]) {
          const b = dots[j]
          if (!b.alive || b.cooldown > 0) continue
          const dx = POSITIONS[i * 3] - POSITIONS[j * 3]
          const dy = POSITIONS[i * 3 + 1] - POSITIONS[j * 3 + 1]
          const dz = POSITIONS[i * 3 + 2] - POSITIONS[j * 3 + 2]
          const distSq = dx * dx + dy * dy + dz * dz
          const r = a.size + b.size
          if (distSq > r * r) continue

          // Same SIZE shatter — but only above the smallest tier so the
          // base level stays as a merge-only floor and we don't get an
          // infinite shatter cascade. Two gen-0 dots just merge.
          if (a.gen === b.gen && a.gen >= 1) {
            a.alive = false
            b.alive = false
            // Use whichever dot still has a pure base for the shatter pitch;
            // fall back to the average gen frequency if both are mixed.
            const seedFreq =
              a.baseIdx !== null
                ? themeFreqs[a.baseIdx]
                : b.baseIdx !== null
                  ? themeFreqs[b.baseIdx]
                  : 220 + a.gen * 80
            spawnShatter(dots, shape, {
              current: a.current,
              next: a.next,
              t: a.t,
            })
            audio.shatter(seedFreq, a.gen)
            topologyChanged = true
            break
          }

          // Otherwise merge into a bigger dot.
          const newGen = Math.min(MAX_GEN, Math.max(a.gen, b.gen) + 1)
          const newRgb = mixRgb(a.rgb, b.rgb)
          const freqA =
            a.baseIdx !== null ? themeFreqs[a.baseIdx] : 220 + a.gen * 60
          const freqB =
            b.baseIdx !== null ? themeFreqs[b.baseIdx] : 220 + b.gen * 60
          a.alive = false
          b.alive = false
          const baseIdx = a.baseIdx === b.baseIdx ? a.baseIdx : null
          const merged = makeDot(
            baseIdx,
            newRgb,
            newGen,
            verts.length,
            adjacency,
            12,
          )
          const useFromA = a.t < b.t
          merged.current = useFromA ? a.current : b.current
          merged.next = useFromA ? a.next : b.next
          merged.t = (a.t + b.t) / 2
          merged.shake = MERGE_SHAKE_DURATION
          dots.push(merged)
          audio.merge(freqA, freqB, a.gen, b.gen)
          topologyChanged = true
          break
        }
      }
    }

    // 3. Compact dead dots in a single O(n) write-pointer pass. splice() in
    // a loop is O(n²) when many dots die in one frame (cascade collisions).
    let writeIdx = 0
    for (let r = 0; r < dots.length; r++) {
      if (dots[r].alive) {
        if (writeIdx !== r) dots[writeIdx] = dots[r]
        writeIdx++
      } else {
        topologyChanged = true
      }
    }
    if (writeIdx !== dots.length) dots.length = writeIdx

    // 4. Cap population — keep biggest, newest dots; trim oldest small ones.
    if (dots.length > MAX_DOTS) {
      dots.sort((x, y) => y.gen - x.gen || y.id - x.id)
      dots.length = MAX_DOTS
      topologyChanged = true
    }

    // 5. Map dots → instance slots; write directly to instanceMatrix/Color.
    const mesh = meshRef.current
    if (!mesh) return
    const colorAttrOnce = mesh.geometry.getAttribute('aDotColor') as
      THREE.InstancedBufferAttribute | undefined
    if (!colorAttrOnce) return // useEffect hasn't allocated colours yet
    const tt = state.clock.elapsedTime
    const liveCount = Math.min(dots.length, MAX_DOTS)
    for (let slot = 0; slot < liveCount; slot++) {
      const d = dots[slot]
      slotDotId.current[slot] = d.id
      // Compute position fresh — POSITIONS is keyed by pre-compaction index
      // and would be stale here.
      const va = verts[d.current]
      const vb = verts[d.next]
      let px = va[0] + (vb[0] - va[0]) * d.t
      let py = va[1] + (vb[1] - va[1]) * d.t
      const pz = va[2] + (vb[2] - va[2]) * d.t
      if (d.shake > 0) {
        const phase = tt * 36
        const amp = (d.shake / MERGE_SHAKE_DURATION) * d.size * 0.85
        px += Math.cos(phase + d.id) * amp
        py += Math.sin(phase * 1.3 + d.id) * amp
      }
      let scale = d.size
      if (d.boost > 0) {
        scale *= 1 + (d.boost / SPLIT_BOOST_DURATION) * 0.55
      } else if (d.shake > 0) {
        scale *= 1 + (d.shake / MERGE_SHAKE_DURATION) * 0.35
      }
      TMP_OBJECT.position.set(px, py, pz)
      TMP_OBJECT.scale.setScalar(scale)
      TMP_OBJECT.updateMatrix()
      mesh.setMatrixAt(slot, TMP_OBJECT.matrix)
      const arr = colorAttrOnce.array as Float32Array
      arr[slot * 3] = d.rgb[0]
      arr[slot * 3 + 1] = d.rgb[1]
      arr[slot * 3 + 2] = d.rgb[2]
    }
    // GPU only renders the first `count` instances — no need to park the rest.
    mesh.count = liveCount
    mesh.instanceMatrix.needsUpdate = true
    colorAttrOnce.needsUpdate = true

    if (topologyChanged) {
      onPopulationChange(dots.length)
    }

    // Rotation: drag overrides auto-spin; throw decays smoothly back into it.
    const group = groupRef.current
    if (group) {
      const drag = dragRef.current
      if (drag.active) {
        group.rotation.y = drag.rotY
        group.rotation.x = drag.rotX
      } else {
        const decay = Math.pow(0.5, dt / 0.7)
        drag.bonusVelX *= decay
        drag.bonusVelY *= decay
        if (Math.abs(drag.bonusVelX) < 1e-4) drag.bonusVelX = 0
        if (Math.abs(drag.bonusVelY) < 1e-4) drag.bonusVelY = 0
        const auto = reducedMotionRef.current ? 0 : 1
        drag.rotY += (AUTO_ROT_Y * auto + drag.bonusVelY) * dt
        drag.rotX += (AUTO_ROT_X * auto + drag.bonusVelX) * dt
        group.rotation.y = drag.rotY
        group.rotation.x = drag.rotX
      }
    }
  })

  const dotGeometry = useMemo(() => new THREE.SphereGeometry(1, 8, 8), [])

  // Merge every wireframe edge into a single LineSegments geometry — one
  // draw call instead of one per edge.
  const wireGeometry = useMemo(() => {
    const positions = new Float32Array(shape.edges.length * 6)
    let p = 0
    for (let i = 0; i < shape.edges.length; i++) {
      const [a, b] = shape.edges[i]
      const va = shape.vertices[a]
      const vb = shape.vertices[b]
      positions[p++] = va[0]
      positions[p++] = va[1]
      positions[p++] = va[2]
      positions[p++] = vb[0]
      positions[p++] = vb[1]
      positions[p++] = vb[2]
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [shape])
  const dotMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          attribute vec3 aDotColor;
          varying vec3 vColor;
          void main() {
            vColor = aDotColor;
            vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vColor;
          void main() {
            gl_FragColor = vec4(vColor, 1.0);
          }
        `,
      }),
    [],
  )

  // Taps break the nearest dot within a generous radius on screen: the dots
  // are small and always moving, so exact hits took far too many tries.
  const { camera, size } = useThree()
  const breakAt = useCallback<TapBreaker>(
    (x, y) => {
      const group = groupRef.current
      if (!group) return
      audio.resume()
      const dots = dotsRef.current
      const verts = shape.vertices
      const v = new THREE.Vector3()
      const onScreen = dots.map((d) => {
        const va = verts[d.current]
        const vb = verts[d.next]
        v.set(
          va[0] + (vb[0] - va[0]) * d.t,
          va[1] + (vb[1] - va[1]) * d.t,
          va[2] + (vb[2] - va[2]) * d.t,
        )
        v.applyMatrix4(group.matrixWorld).project(camera)
        // Dots behind the camera plane can't be tapped.
        if (v.z > 1) return { x: Infinity, y: Infinity }
        return {
          x: ((v.x + 1) / 2) * size.width,
          y: ((1 - v.y) / 2) * size.height,
        }
      })
      const hit = nearestWithin(onScreen, x, y, hitRadius(size.width))
      if (hit < 0) return
      const dot = dots[hit]
      if (!dot.alive) return
      const targetGen = Math.max(0, dot.gen - 1)
      const pieces = piecesForBreak()
      const adjacency = shape.adjacency
      dot.alive = false
      audio.clickBreak(dot.gen)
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
        piece.boost = SPLIT_BOOST_DURATION
        dots.push(piece)
      }
      onPopulationChange(dots.length)
    },
    [audio, shape, onPopulationChange, camera, size],
  )
  useEffect(() => {
    tapRef.current = breakAt
    return () => {
      tapRef.current = null
    }
  }, [tapRef, breakAt])

  return (
    <group ref={groupRef}>
      <lineSegments geometry={wireGeometry}>
        <lineBasicMaterial
          color={lineColor}
          transparent
          opacity={lineOpacity}
          toneMapped={false}
        />
      </lineSegments>
      <instancedMesh
        ref={meshRef}
        args={[dotGeometry, dotMaterial, MAX_DOTS]}
        frustumCulled={false}
      />
    </group>
  )
}

function CameraRig({ targetRef }: { targetRef: { current: number } }) {
  const { camera } = useThree()
  // Easing the camera toward the slider target each frame is the standard R3F
  // pattern — mutating the camera in the frame loop is the design, not an
  // oversight (same as the Sim useFrame mutating group/mesh state below).
  /* eslint-disable react-hooks/immutability */
  useFrame((_, delta) => {
    camera.position.z +=
      (targetRef.current - camera.position.z) * Math.min(1, delta * 6)
  })
  /* eslint-enable react-hooks/immutability */
  return null
}

function spawnShatter(
  dots: Dot[],
  shape: ShapeData,
  near: { current: number; next: number; t: number },
) {
  const verts = shape.vertices
  const adjacency = shape.adjacency
  // Pick SHATTER_PIECES distinct palette indices, rotated by a random offset
  // so different shatters don't always produce the same colours.
  const offset = Math.floor(Math.random() * PALETTE_LEN)
  for (let k = 0; k < SHATTER_PIECES; k++) {
    const i = (offset + k) % PALETTE_LEN
    const piece = makeDot(i, PALETTE[i].rgb, 0, verts.length, adjacency, 6)
    // Spawn at the collision site, then send each piece outward to a
    // random neighbour of the nearer edge endpoint.
    const useNext = near.t > 0.5
    piece.current = useNext ? near.next : near.current
    const neighbours = adjacency[piece.current]
    piece.next =
      neighbours[Math.floor(Math.random() * neighbours.length)] ?? piece.current
    piece.t = 0
    piece.boost = SPLIT_BOOST_DURATION
    dots.push(piece)
  }
}

/* ── Public component ─────────────────────────────────────────── */

export interface LifeFigureProps {
  initialDotCount?: number
  className?: string
  onPopulationChange?: (n: number) => void
  resetSignal?: number
  /** Sound theme id from SOUND_THEMES — defaults to the first entry. */
  themeId?: string
  /** Fill the parent absolutely (drops the square aspect ratio). */
  fill?: boolean
  /** Disable audio entirely (e.g. lite home-page version). */
  muted?: boolean
  /** Wireframe edge colour — boost for dark backdrops where the default
   *  pewter blue loses too much contrast. */
  lineColor?: string
  /** Wireframe opacity. */
  lineOpacity?: number
  /** Initial camera Z distance. Smaller = more zoomed in. Default 3.0 —
   *  frames the whole torus-knot with margin so spinning lobes don't clip
   *  the canvas edge (2.6 cropped them). */
  cameraDistance?: number
  /** Show a zoom slider overlay on the right edge of the canvas. */
  showZoom?: boolean
}

export default function LifeFigure({
  initialDotCount = 14,
  className,
  onPopulationChange,
  resetSignal = 0,
  themeId = DEFAULT_THEME_ID,
  fill = false,
  muted = false,
  lineColor = '#7390b6',
  lineOpacity = 0.85,
  cameraDistance = 3.0,
  showZoom = false,
}: LifeFigureProps) {
  const shape = useMemo(() => buildTorusKnotShape(), [])
  const audio = useMemo(
    () => (muted ? new SilentAudio() : new LifeAudio()),
    [muted],
  )
  const themeFreqs = useMemo(
    () => (SOUND_THEMES.find((t) => t.id === themeId) ?? SOUND_THEMES[0]).freqs,
    [themeId],
  )
  const [, setPop] = useState(initialDotCount)
  const handlePop = useCallback(
    (n: number) => {
      setPop(n)
      onPopulationChange?.(n)
    },
    [onPopulationChange],
  )

  // Camera zoom state — shared between the slider (outside Canvas) and
  // CameraRig (inside Canvas) via a mutable ref to avoid per-frame re-renders.
  const [camZ, setCamZ] = useState(cameraDistance)
  const camZRef = useRef(cameraDistance)
  const handleZoom = useCallback((e: { target: HTMLInputElement }) => {
    const v = parseFloat(e.target.value)
    setCamZ(v)
    camZRef.current = v
  }, [])

  // Pause the render loop (and the physics sim) whenever the figure is off
  // screen, so a mid-page canvas doesn't burn GPU/CPU while you read the rest
  // of the page. Starts active so it paints immediately on mount.
  const wrapRef = useRef<HTMLDivElement>(null)
  const tapRef = useRef<TapBreaker | null>(null)
  const downAtRef = useRef<{ x: number; y: number } | null>(null)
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

  // Pause rendering while the page is actively scrolling, resuming ~150ms
  // after it stops — a WebGL frame every vsync competes with the compositor
  // and was the second-biggest source of scroll jank on the home page.
  const [scrolling, setScrolling] = useState(false)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let isScrolling = false
    const onScroll = () => {
      if (!isScrolling) {
        isScrolling = true
        setScrolling(true)
      }
      clearTimeout(timer)
      timer = setTimeout(() => {
        isScrolling = false
        setScrolling(false)
      }, 150)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimeout(timer)
    }
  }, [])

  const dragRef = useRef<DragRotation>({
    rotX: 0,
    rotY: 0,
    active: false,
    bonusVelX: 0,
    bonusVelY: 0,
    lastMoveTime: 0,
    lastDx: 0,
    lastDy: 0,
  })

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      audio.resume()
      downAtRef.current = { x: e.clientX, y: e.clientY }
      const drag = dragRef.current
      drag.active = true
      drag.bonusVelX = 0
      drag.bonusVelY = 0
      drag.lastMoveTime = performance.now()
      drag.lastDx = 0
      drag.lastDy = 0
    },
    [audio],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current
      if (!drag.active) return
      drag.rotY += e.movementX * DRAG_RAD_PER_PX
      drag.rotX += e.movementY * DRAG_RAD_PER_PX
      drag.lastDx = e.movementX
      drag.lastDy = e.movementY
      drag.lastMoveTime = performance.now()
    },
    [],
  )

  const handlePointerEnd = useCallback(() => {
    const drag = dragRef.current
    const elapsed = performance.now() - drag.lastMoveTime
    if (elapsed < 80) {
      const seconds = Math.max(elapsed / 1000, 0.016)
      const vy = (drag.lastDx * DRAG_RAD_PER_PX) / seconds
      const vx = (drag.lastDy * DRAG_RAD_PER_PX) / seconds
      drag.bonusVelY = Math.max(
        -THROW_MAX,
        Math.min(THROW_MAX, vy * THROW_GAIN),
      )
      drag.bonusVelX = Math.max(
        -THROW_MAX,
        Math.min(THROW_MAX, vx * THROW_GAIN),
      )
    }
    drag.active = false
    drag.lastDx = 0
    drag.lastDy = 0
    downAtRef.current = null
  }, [])

  // A press that barely moved is a tap: break the nearest dot. Anything
  // longer is a drag to spin the shape.
  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const down = downAtRef.current
      const wrap = wrapRef.current
      // Only presses on the scene itself, not on the zoom slider.
      const onScene = (e.target as Element).tagName === 'CANVAS'
      if (down && wrap && tapRef.current && onScene) {
        const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y)
        if (moved < TAP_SLOP_PX) {
          const canvas = wrap.querySelector('canvas') ?? wrap
          const r = canvas.getBoundingClientRect()
          tapRef.current(e.clientX - r.left, e.clientY - r.top)
        }
      }
      handlePointerEnd()
    },
    [handlePointerEnd],
  )

  return (
    <div
      ref={wrapRef}
      className={`${styles.root}${fill ? ` ${styles.fill}` : ''}${className ? ` ${className}` : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerEnd}
    >
      <Canvas
        frameloop={active && !scrolling ? 'always' : 'never'}
        camera={{ position: [0, 0, cameraDistance], fov: 38 }}
        dpr={[1, 1.5]}
      >
        <CameraRig targetRef={camZRef} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[2, 3, 4]} intensity={0.7} />
        <directionalLight
          position={[-3, -2, -1]}
          intensity={0.25}
          color="#88aaff"
        />
        <Sim
          key={resetSignal}
          shape={shape}
          audio={audio}
          initialDotCount={initialDotCount}
          onPopulationChange={handlePop}
          dragRef={dragRef}
          tapRef={tapRef}
          themeFreqs={themeFreqs}
          lineColor={lineColor}
          lineOpacity={lineOpacity}
        />
      </Canvas>

      {showZoom && (
        <div className={styles.zoomRail} aria-label="Zoom level">
          <span className={styles.zoomLabel} aria-hidden="true">
            +
          </span>
          <input
            type="range"
            className={styles.zoomSlider}
            min={1.6}
            max={4.5}
            step={0.05}
            value={camZ}
            onChange={handleZoom}
            aria-label="Camera zoom"
          />
          <span className={styles.zoomLabel} aria-hidden="true">
            −
          </span>
        </div>
      )}
    </div>
  )
}
