'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { silenceThreeClockDeprecation } from '@/lib/silence-three-clock-warning'
import styles from './CodeFigure.module.css'
import { pauseWhenHidden } from '@/lib/pause-audio-when-hidden'

silenceThreeClockDeprecation()

export type CodeFigureVariant =
  'icosahedron' | 'torus-knot' | 'torus' | 'dodecahedron'

interface ShapeData {
  vertices: [number, number, number][]
  edges: [number, number][]
  adjacency: number[][]
}

/**
 * Build a deduplicated vertex list + edge set from a Three.js geometry.
 * Handles both indexed (TorusGeometry, TorusKnotGeometry) and non-indexed
 * (PolyhedronGeometry — Icosahedron/Dodecahedron) triangle lists. Vertices
 * within an epsilon are collapsed so shared edges are extracted exactly once.
 */
function buildShapeFromGeometry(geometry: THREE.BufferGeometry): ShapeData {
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
    if (found >= 0) {
      indexMap[i] = found
    } else {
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

  return { vertices: uniqueVerts, edges, adjacency }
}

interface VariantConfig {
  build: () => THREE.BufferGeometry
  /** Fixed traveller count; used unless travellerCountRange is set. */
  travellerCount: number
  /** When set, picks a random count in [min, max] each mount — varied groupings. */
  travellerCountRange?: [number, number]
  /** Show static spheres at every vertex of the mesh. */
  showVertexSpheres: boolean
  /** Render only every Nth vertex sphere (1 = every vertex). */
  vertexSphereStride: number
  /** Travellers reverse direction on collision (with a brief cooldown). */
  travellerCollisions: boolean
  rotateY: number
  rotateX: number
  travellerSpeedMin: number
  travellerSpeedRange: number
  lineWidth: number
  vertexRadius: number
  travellerRadius: number
}

const VARIANT_CONFIG: Record<CodeFigureVariant, VariantConfig> = {
  icosahedron: {
    build: () => new THREE.IcosahedronGeometry(1, 1),
    travellerCount: 18,
    showVertexSpheres: true,
    vertexSphereStride: 1,
    travellerCollisions: false,
    rotateY: 0.08,
    rotateX: 0.025,
    travellerSpeedMin: 0.18,
    travellerSpeedRange: 0.18,
    lineWidth: 0.9,
    vertexRadius: 0.035,
    travellerRadius: 0.07,
  },
  'torus-knot': {
    // Lower segment counts → fewer, bigger faces → fewer cyan vertex dots.
    build: () => new THREE.TorusKnotGeometry(0.62, 0.18, 40, 4, 3, 2),
    travellerCount: 10,
    travellerCountRange: [6, 14],
    showVertexSpheres: true,
    vertexSphereStride: 2, // half the dots
    travellerCollisions: true,
    rotateY: 0.05,
    rotateX: 0.02,
    travellerSpeedMin: 0.18,
    travellerSpeedRange: 0.16,
    lineWidth: 0.8,
    vertexRadius: 0.018,
    // Same size as the cyan vertex dots — travellers are now small bright
    // beads on the wire rather than large yellow blobs.
    travellerRadius: 0.018,
  },
  torus: {
    build: () => new THREE.TorusGeometry(0.82, 0.22, 8, 16),
    travellerCount: 10,
    travellerCountRange: [6, 14],
    showVertexSpheres: true,
    vertexSphereStride: 1,
    travellerCollisions: true,
    rotateY: 0.04,
    rotateX: 0.035,
    travellerSpeedMin: 0.18,
    travellerSpeedRange: 0.16,
    lineWidth: 0.8,
    vertexRadius: 0.018,
    travellerRadius: 0.045,
  },
  dodecahedron: {
    build: () => new THREE.DodecahedronGeometry(1, 1),
    travellerCount: 16,
    showVertexSpheres: true,
    vertexSphereStride: 1,
    travellerCollisions: false,
    rotateY: 0.07,
    rotateX: 0.025,
    travellerSpeedMin: 0.2,
    travellerSpeedRange: 0.16,
    lineWidth: 0.9,
    vertexRadius: 0.034,
    travellerRadius: 0.07,
  },
}

/** 0 = common (cyan), 1 = rare (warm). Rare gets the effects-heavy sound. */
type TravellerKind = 0 | 1

interface TravellerState {
  current: number
  next: number
  t: number
  speed: number
  kind: TravellerKind
  /** Seconds remaining where this traveller can't reverse from a collision. */
  cooldown: number
  /** Last computed local 3D position — used for pairwise collision detection. */
  pos: [number, number, number]
}

function pickNeighbor(adj: number[][], from: number, exclude?: number): number {
  const neighbors = adj[from].filter((n) => n !== exclude)
  return neighbors[Math.floor(Math.random() * neighbors.length)] ?? adj[from][0]
}

function makeTraveller(
  adj: number[][],
  speedMin: number,
  speedRange: number,
  kind: TravellerKind,
): TravellerState {
  const start = Math.floor(Math.random() * adj.length)
  const next = pickNeighbor(adj, start)
  return {
    current: start,
    next,
    t: Math.random(),
    speed: speedMin + Math.random() * speedRange,
    kind,
    cooldown: 0,
    pos: [0, 0, 0],
  }
}

const COLLISION_COOLDOWN = 0.4
/** ~1 in 4 travellers picks the rare colour with the effected sound. */
const RARE_PROBABILITY = 0.25

/**
 * Shared between the wrapping div (input) and the R3F Mesh (output).
 * Holds the entire rotation state so the drag handler can write current
 * rotation + throw velocity, and the Mesh can read everything per frame.
 */
interface DragRotation {
  /** Current rotation about the world Y axis (radians). */
  rotY: number
  /** Current rotation about the world X axis (radians). */
  rotX: number
  /** True while a pointer is held down on the canvas wrapper. */
  active: boolean
  /** Extra angular velocity (radians / second) layered on top of the
   *  base auto-rotation. Decays exponentially so a fling settles back. */
  bonusVelX: number
  bonusVelY: number
  /** Most recent pointermove time + delta — used to compute throw velocity. */
  lastMoveTime: number
  lastDx: number
  lastDy: number
}

/** NDC mouse position over the canvas wrapper; null when outside. */
interface HoverState {
  x: number | null
  y: number | null
}

interface MeshProps {
  reducedMotion: boolean
  variant: CodeFigureVariant
  lineColor: string
  vertexColor: string
  travellerColors: [string, string]
  dragRef?: React.RefObject<DragRotation>
  hoverRef?: React.RefObject<HoverState>
  onCollision?: (kind: TravellerKind) => void
}

const HOVER_RADIUS = 0.55
const HOVER_MAX_SCALE = 3.2

function Mesh({
  reducedMotion,
  variant,
  lineColor,
  vertexColor,
  travellerColors,
  dragRef,
  hoverRef,
  onCollision,
}: MeshProps) {
  const cfg = VARIANT_CONFIG[variant]
  const groupRef = useRef<THREE.Group>(null)
  const travellerRefs = useRef<Array<THREE.Mesh | null>>([])
  const vertexSphereRefs = useRef<Array<THREE.Mesh | null>>([])

  // Random count per mount when the variant opts in — avoids a uniform crowd.
  // useState's lazy initializer runs exactly once per mount, which is what we
  // want; useMemo + Math.random violates the purity rule.
  const [travellerCount] = useState(() => {
    if (cfg.travellerCountRange) {
      const [min, max] = cfg.travellerCountRange
      return min + Math.floor(Math.random() * (max - min + 1))
    }
    return cfg.travellerCount
  })

  const travellerIndices = useMemo(
    () => Array.from({ length: travellerCount }, (_, i) => i),
    [travellerCount],
  )

  const shape = useMemo(() => {
    const geometry = cfg.build()
    const data = buildShapeFromGeometry(geometry)
    geometry.dispose()
    return data
  }, [cfg])

  // Pre-compute each traveller's kind once at mount so colours are stable.
  const [travellerKinds] = useState<TravellerKind[]>(() =>
    Array.from({ length: travellerCount }, () =>
      Math.random() < RARE_PROBABILITY ? 1 : 0,
    ),
  )

  const travellers = useRef<TravellerState[]>(
    Array.from({ length: travellerCount }, (_, i) =>
      makeTraveller(
        shape.adjacency,
        cfg.travellerSpeedMin,
        cfg.travellerSpeedRange,
        travellerKinds[i],
      ),
    ),
  )

  // Collision threshold scales with traveller size — they "touch" when
  // surfaces meet.
  const collisionThreshold = cfg.travellerRadius * 2 * 1.6
  const collisionThresholdSq = collisionThreshold * collisionThreshold

  // Pre-allocated scratch math objects for hover projection — avoid per-frame
  // GC churn.
  const hoverPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
    [],
  )
  const hoverRay = useMemo(() => new THREE.Raycaster(), [])
  const hoverNdc = useMemo(() => new THREE.Vector2(), [])
  const hoverWorld = useMemo(() => new THREE.Vector3(), [])
  const hoverLocal = useMemo(() => new THREE.Vector3(), [])

  /* eslint-disable react-hooks/immutability */
  // dragRef is shared input + integrated rotation state — mutating it from
  // the frame loop is the design, not an oversight. The rule below is
  // disabled for the whole useFrame body.
  useFrame(({ camera }, delta) => {
    const group = groupRef.current
    if (!group) return

    const drag = dragRef?.current

    if (drag) {
      if (!reducedMotion && !drag.active) {
        // Advance auto-rotation, plus any decaying throw velocity.
        drag.rotY += (cfg.rotateY + drag.bonusVelY) * delta
        drag.rotX += (cfg.rotateX + drag.bonusVelX) * delta
        // Exponential decay back toward zero — ~0.7s halflife feels good.
        const decay = Math.pow(0.5, delta / 0.7)
        drag.bonusVelX *= decay
        drag.bonusVelY *= decay
        if (Math.abs(drag.bonusVelX) < 1e-4) drag.bonusVelX = 0
        if (Math.abs(drag.bonusVelY) < 1e-4) drag.bonusVelY = 0
      }
      group.rotation.y = drag.rotY
      group.rotation.x = drag.rotX
    } else if (!reducedMotion) {
      group.rotation.y += delta * cfg.rotateY
      group.rotation.x += delta * cfg.rotateX
    }

    // 1. Advance each traveller; record world-local position.
    for (let i = 0; i < travellers.current.length; i++) {
      const traveller = travellers.current[i]
      if (traveller.cooldown > 0) traveller.cooldown -= delta

      if (!reducedMotion) {
        traveller.t += traveller.speed * delta
        if (traveller.t >= 1) {
          traveller.t -= 1
          const arrived = traveller.next
          const next = pickNeighbor(shape.adjacency, arrived, traveller.current)
          traveller.current = arrived
          traveller.next = next
          traveller.speed =
            cfg.travellerSpeedMin + Math.random() * cfg.travellerSpeedRange
        }
      }

      const a = shape.vertices[traveller.current]
      const b = shape.vertices[traveller.next]
      traveller.pos[0] = a[0] + (b[0] - a[0]) * traveller.t
      traveller.pos[1] = a[1] + (b[1] - a[1]) * traveller.t
      traveller.pos[2] = a[2] + (b[2] - a[2]) * traveller.t
    }

    // 2. Pairwise collision check — two travellers within threshold reverse
    //    direction. Cooldown prevents oscillation after a bounce.
    if (cfg.travellerCollisions && !reducedMotion) {
      for (let i = 0; i < travellers.current.length; i++) {
        const ti = travellers.current[i]
        if (ti.cooldown > 0) continue
        for (let j = i + 1; j < travellers.current.length; j++) {
          const tj = travellers.current[j]
          if (tj.cooldown > 0) continue

          const dx = ti.pos[0] - tj.pos[0]
          const dy = ti.pos[1] - tj.pos[1]
          const dz = ti.pos[2] - tj.pos[2]
          const d2 = dx * dx + dy * dy + dz * dz
          if (d2 >= collisionThresholdSq) continue

          // Reverse both: swap the directed edge and flip t.
          const tmpI = ti.current
          ti.current = ti.next
          ti.next = tmpI
          ti.t = 1 - ti.t
          ti.cooldown = COLLISION_COOLDOWN

          const tmpJ = tj.current
          tj.current = tj.next
          tj.next = tmpJ
          tj.t = 1 - tj.t
          tj.cooldown = COLLISION_COOLDOWN

          // Recompute positions immediately so the next pair check is correct.
          const ai = shape.vertices[ti.current]
          const bi = shape.vertices[ti.next]
          ti.pos[0] = ai[0] + (bi[0] - ai[0]) * ti.t
          ti.pos[1] = ai[1] + (bi[1] - ai[1]) * ti.t
          ti.pos[2] = ai[2] + (bi[2] - ai[2]) * ti.t
          const aj = shape.vertices[tj.current]
          const bj = shape.vertices[tj.next]
          tj.pos[0] = aj[0] + (bj[0] - aj[0]) * tj.t
          tj.pos[1] = aj[1] + (bj[1] - aj[1]) * tj.t
          tj.pos[2] = aj[2] + (bj[2] - aj[2]) * tj.t
          // The "louder" kind wins — rare collisions prefer the rare sound
          // even if one party is common.
          onCollision?.(Math.max(ti.kind, tj.kind) as TravellerKind)
          break
        }
      }
    }

    // 3. Push final positions into the meshes.
    for (let i = 0; i < travellers.current.length; i++) {
      const ref = travellerRefs.current[i]
      if (ref) {
        const p = travellers.current[i].pos
        ref.position.set(p[0], p[1], p[2])
      }
    }

    // 4. Hover attraction — vertex spheres near the projected mouse swell up
    //    so empty wireframe regions visibly respond to the cursor.
    const hover = hoverRef?.current
    if (hover && hover.x !== null && hover.y !== null) {
      hoverNdc.set(hover.x, hover.y)
      hoverRay.setFromCamera(hoverNdc, camera)
      if (hoverRay.ray.intersectPlane(hoverPlane, hoverWorld)) {
        // Convert world-space hover point into the rotated group's local
        // frame so we can compare against the static vertex coordinates.
        hoverLocal.copy(hoverWorld)
        group.worldToLocal(hoverLocal)
        for (let i = 0; i < shape.vertices.length; i++) {
          const ref = vertexSphereRefs.current[i]
          if (!ref) continue
          const v = shape.vertices[i]
          const dx = v[0] - hoverLocal.x
          const dy = v[1] - hoverLocal.y
          const dz = v[2] - hoverLocal.z
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz)
          // Smooth-cosine falloff inside HOVER_RADIUS.
          const fall =
            d < HOVER_RADIUS
              ? 0.5 + 0.5 * Math.cos((d / HOVER_RADIUS) * Math.PI)
              : 0
          const target = 1 + fall * (HOVER_MAX_SCALE - 1)
          // Critically-damped chase toward the target scale.
          const cur = ref.scale.x
          const next = cur + (target - cur) * Math.min(1, delta * 18)
          ref.scale.setScalar(next)
        }
      }
    } else {
      // Mouse is outside the canvas — relax everyone back to scale 1.
      for (let i = 0; i < shape.vertices.length; i++) {
        const ref = vertexSphereRefs.current[i]
        if (!ref) continue
        const cur = ref.scale.x
        if (cur === 1) continue
        const next = cur + (1 - cur) * Math.min(1, delta * 8)
        ref.scale.setScalar(next)
      }
    }
  })
  /* eslint-enable react-hooks/immutability */

  return (
    <group ref={groupRef}>
      {shape.edges.map(([a, b], i) => (
        <Line
          key={i}
          points={[shape.vertices[a], shape.vertices[b]]}
          color={lineColor}
          lineWidth={cfg.lineWidth}
          opacity={0.42}
          transparent
        />
      ))}

      {cfg.showVertexSpheres &&
        shape.vertices.map((v, i) =>
          i % cfg.vertexSphereStride === 0 ? (
            <mesh
              key={`vertex-${i}`}
              position={v}
              ref={(el) => {
                vertexSphereRefs.current[i] = el
              }}
            >
              <sphereGeometry args={[cfg.vertexRadius, 12, 12]} />
              <meshBasicMaterial
                color={vertexColor}
                opacity={0.75}
                transparent
              />
            </mesh>
          ) : null,
        )}

      {travellerIndices.map((i) => (
        <mesh
          key={`trav-${i}`}
          ref={(el) => {
            travellerRefs.current[i] = el
          }}
        >
          <sphereGeometry args={[cfg.travellerRadius, 18, 18]} />
          <meshBasicMaterial color={travellerColors[travellerKinds[i]]} />
        </mesh>
      ))}
    </group>
  )
}

function useReducedMotion() {
  return useSyncExternalStore(
    (callback) => {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
      mql.addEventListener('change', callback)
      return () => mql.removeEventListener('change', callback)
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  )
}

// E pentatonic notes shared by both kinds — the kinds differ in tone, not pitch.
const COLLISION_NOTES = [659.25, 783.99, 880.0, 987.77, 1174.66, 1318.51]
const COLLISION_MIN_GAP_MS = 90

/**
 * Two-voice WebAudio blip used for traveller-collision sounds.
 *
 * Common voice (kind 0): square wave, dry, classic 8-bit blip.
 * Rare voice (kind 1):   sawtooth wave routed through a fast delay so
 *                        each rare hit echoes a few times — distinct from
 *                        the common voice without introducing a new tonality.
 *
 * Lazy-creates an AudioContext on first call and throttles to keep dense
 * collision streams musical rather than a buzzer.
 */
function useCollisionBlip() {
  const ctxRef = useRef<AudioContext | null>(null)
  const delayInRef = useRef<AudioNode | null>(null)
  const lastPlayRef = useRef(0)
  const noteIdxRef = useRef(0)

  return useCallback((kind: TravellerKind = 0) => {
    if (typeof window === 'undefined') return
    const now = performance.now()
    if (now - lastPlayRef.current < COLLISION_MIN_GAP_MS) return
    lastPlayRef.current = now

    type WindowWithLegacyAudio = Window &
      typeof globalThis & { webkitAudioContext?: typeof AudioContext }
    const w = window as WindowWithLegacyAudio
    const Ctor = w.AudioContext ?? w.webkitAudioContext
    if (!Ctor) return
    if (!ctxRef.current) {
      const ctx = pauseWhenHidden(new Ctor())
      const delay = ctx.createDelay(0.5)
      delay.delayTime.value = 0.11 // fast tap
      const fb = ctx.createGain()
      fb.gain.value = 0.42
      const wet = ctx.createGain()
      wet.gain.value = 0.55
      delay.connect(fb).connect(delay)
      delay.connect(wet).connect(ctx.destination)
      ctxRef.current = ctx
      delayInRef.current = delay
    }
    const ctx = ctxRef.current
    if (ctx.state === 'suspended') ctx.resume()

    const i = noteIdxRef.current
    noteIdxRef.current = (i + 1) % COLLISION_NOTES.length
    const freq = COLLISION_NOTES[i]
    const t0 = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    if (kind === 1) {
      // Rare: sawtooth, delay-tail, slightly quieter so the echoes don't dominate.
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(freq, t0)
      gain.gain.setValueAtTime(0, t0)
      gain.gain.linearRampToValueAtTime(0.045, t0 + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18)
      osc.connect(gain)
      gain.connect(ctx.destination)
      if (delayInRef.current) gain.connect(delayInRef.current)
    } else {
      // Common: dry square, the existing 8-bit blip.
      osc.type = 'square'
      osc.frequency.setValueAtTime(freq, t0)
      gain.gain.setValueAtTime(0, t0)
      gain.gain.linearRampToValueAtTime(0.06, t0 + 0.005)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16)
      osc.connect(gain).connect(ctx.destination)
    }
    osc.start(t0)
    osc.stop(t0 + 0.22)
  }, [])
}

/** Pixel → radian gain for drag rotation. */
const DRAG_RAD_PER_PX = 0.005
/** Multiplier from pixel velocity to radians/sec for the throw. */
const THROW_GAIN = 1.6
/** Cap on throw angular velocity to keep the spin tasteful. */
const THROW_MAX = 6

interface CodeFigureProps {
  variant?: CodeFigureVariant
  lineColor?: string
  vertexColor?: string
  travellerColor?: string
  /** Optional second traveller colour — used by half the travellers. */
  travellerColorRare?: string
  cameraDistance?: number
  /** Make the canvas fill its parent (use with absolute-positioned wrapper). */
  fill?: boolean
  /** Allow drag-rotate on the canvas; auto-rotation resumes on release. */
  draggable?: boolean
  /** Mouse hover near a vertex sphere swells it up. */
  hoverAttraction?: boolean
  /** Play a small note each time two travellers collide. */
  soundOnCollision?: boolean
}

export default function CodeFigure({
  variant = 'icosahedron',
  lineColor = '#5eead4',
  vertexColor = '#5eead4',
  travellerColor = '#5eead4',
  travellerColorRare = '#fcd34d',
  cameraDistance = 3.6,
  fill = false,
  draggable = false,
  hoverAttraction = false,
  soundOnCollision = false,
}: CodeFigureProps) {
  const reducedMotion = useReducedMotion()
  const blip = useCollisionBlip()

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
  const hoverRef = useRef<HoverState>({ x: null, y: null })
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Pointer-drag handlers wired directly to the wrapper so dragging on
  // empty section space rotates the figure. Pointer capture keeps the drag
  // alive even when the cursor leaves the element bounds.
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggable || reducedMotion) return
      if (
        e.target instanceof Element &&
        e.target.closest('a, button, input, textarea')
      )
        return
      e.currentTarget.setPointerCapture(e.pointerId)
      dragRef.current.active = true
      // Cancel any in-flight throw so the new drag starts clean.
      dragRef.current.bonusVelX = 0
      dragRef.current.bonusVelY = 0
      dragRef.current.lastMoveTime = performance.now()
      dragRef.current.lastDx = 0
      dragRef.current.lastDy = 0
    },
    [draggable, reducedMotion],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggable || !dragRef.current.active) return
      const drag = dragRef.current
      drag.rotY += e.movementX * DRAG_RAD_PER_PX
      drag.rotX += e.movementY * DRAG_RAD_PER_PX
      drag.lastDx = e.movementX
      drag.lastDy = e.movementY
      drag.lastMoveTime = performance.now()
    },
    [draggable],
  )

  const handlePointerEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggable) return
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
      const drag = dragRef.current
      // Convert the most recent pointer movement into an angular velocity. If
      // the user was still moving the mouse when they let go, that becomes a
      // satisfying throw; if they paused first, the throw fizzles to nothing.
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
    },
    [draggable],
  )

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!hoverAttraction) return
      updateHoverFromEvent(e, wrapperRef.current, hoverRef.current)
    },
    [hoverAttraction],
  )

  const handlePointerHover = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!hoverAttraction) return
      updateHoverFromEvent(e, wrapperRef.current, hoverRef.current)
    },
    [hoverAttraction],
  )

  const handlePointerLeave = useCallback(() => {
    if (!hoverAttraction) return
    hoverRef.current.x = null
    hoverRef.current.y = null
  }, [hoverAttraction])

  // Make sure a clean state if the component unmounts mid-drag.
  useEffect(() => {
    const drag = dragRef.current
    return () => {
      drag.active = false
    }
  }, [])

  const className = fill ? `${styles.figure} ${styles.fill}` : styles.figure
  const cursorMode = draggable && !reducedMotion ? 'grab' : undefined

  return (
    <div
      ref={wrapperRef}
      className={className}
      data-cursor={cursorMode}
      onPointerDown={handlePointerDown}
      onPointerMove={(e) => {
        handlePointerMove(e)
        handlePointerHover(e)
      }}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <Canvas
        camera={{ position: [0, 0, cameraDistance], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Mesh
          reducedMotion={reducedMotion}
          variant={variant}
          lineColor={lineColor}
          vertexColor={vertexColor}
          travellerColors={[travellerColor, travellerColorRare]}
          dragRef={draggable ? dragRef : undefined}
          hoverRef={hoverAttraction ? hoverRef : undefined}
          onCollision={soundOnCollision ? blip : undefined}
        />
      </Canvas>
    </div>
  )
}

/** Convert an event's clientX/Y to NDC inside the wrapper rect. */
function updateHoverFromEvent(
  e: React.PointerEvent<HTMLDivElement>,
  wrapper: HTMLDivElement | null,
  hover: HoverState,
) {
  if (!wrapper) return
  const rect = wrapper.getBoundingClientRect()
  hover.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  hover.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
}
