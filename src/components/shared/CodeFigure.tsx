'use client'

import { useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import styles from './CodeFigure.module.css'

export type CodeFigureVariant =
  | 'icosahedron'
  | 'torus-knot'
  | 'torus'
  | 'dodecahedron'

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

  const adjacency: number[][] = Array.from({ length: uniqueVerts.length }, () => [])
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
    travellerCollisions: true,
    rotateY: 0.05,
    rotateX: 0.02,
    travellerSpeedMin: 0.18,
    travellerSpeedRange: 0.16,
    lineWidth: 0.8,
    vertexRadius: 0.018,
    travellerRadius: 0.05,
  },
  torus: {
    build: () => new THREE.TorusGeometry(0.82, 0.22, 8, 16),
    travellerCount: 10,
    travellerCountRange: [6, 14],
    showVertexSpheres: true,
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

interface TravellerState {
  current: number
  next: number
  t: number
  speed: number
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
): TravellerState {
  const start = Math.floor(Math.random() * adj.length)
  const next = pickNeighbor(adj, start)
  return {
    current: start,
    next,
    t: Math.random(),
    speed: speedMin + Math.random() * speedRange,
    cooldown: 0,
    pos: [0, 0, 0],
  }
}

const COLLISION_COOLDOWN = 0.4

interface MeshProps {
  reducedMotion: boolean
  variant: CodeFigureVariant
  lineColor: string
  vertexColor: string
  travellerColor: string
}

function Mesh({ reducedMotion, variant, lineColor, vertexColor, travellerColor }: MeshProps) {
  const cfg = VARIANT_CONFIG[variant]
  const groupRef = useRef<THREE.Group>(null)
  const travellerRefs = useRef<Array<THREE.Mesh | null>>([])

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

  const travellers = useRef<TravellerState[]>(
    Array.from({ length: travellerCount }, () =>
      makeTraveller(shape.adjacency, cfg.travellerSpeedMin, cfg.travellerSpeedRange),
    ),
  )

  // Collision threshold scales with traveller size — they "touch" when
  // surfaces meet.
  const collisionThreshold = (cfg.travellerRadius * 2) * 1.15
  const collisionThresholdSq = collisionThreshold * collisionThreshold

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return

    if (!reducedMotion) {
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
          traveller.speed = cfg.travellerSpeedMin + Math.random() * cfg.travellerSpeedRange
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
  })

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
        shape.vertices.map((v, i) => (
          <mesh key={`vertex-${i}`} position={v}>
            <sphereGeometry args={[cfg.vertexRadius, 12, 12]} />
            <meshBasicMaterial color={vertexColor} opacity={0.75} transparent />
          </mesh>
        ))}

      {travellerIndices.map((i) => (
        <mesh
          key={`trav-${i}`}
          ref={(el) => {
            travellerRefs.current[i] = el
          }}
        >
          <sphereGeometry args={[cfg.travellerRadius, 18, 18]} />
          <meshBasicMaterial color={travellerColor} />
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

interface CodeFigureProps {
  variant?: CodeFigureVariant
  lineColor?: string
  vertexColor?: string
  travellerColor?: string
  cameraDistance?: number
}

export default function CodeFigure({
  variant = 'icosahedron',
  lineColor = '#5eead4',
  vertexColor = '#5eead4',
  travellerColor = '#fcd34d',
  cameraDistance = 3.6,
}: CodeFigureProps) {
  const reducedMotion = useReducedMotion()

  return (
    <div className={styles.figure}>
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
          travellerColor={travellerColor}
        />
      </Canvas>
    </div>
  )
}
