'use client'

import { useMemo, useRef, useSyncExternalStore } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import styles from './CodeFigure.module.css'

interface ShapeData {
  vertices: [number, number, number][]
  edges: [number, number][]
  adjacency: number[][]
}

/**
 * Build a deduplicated vertex list + edge set from a Three.js geometry.
 * IcosahedronGeometry produces a non-indexed mesh with each face stored as
 * three consecutive positions; vertices on shared edges are duplicated, so
 * we collapse them within an epsilon before extracting unique edges.
 */
function buildShape(detail: number): ShapeData {
  const geometry = new THREE.IcosahedronGeometry(1, detail)
  const positions = geometry.attributes.position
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

  const edgeSet = new Set<string>()
  for (let i = 0; i < positions.count; i += 3) {
    const a = indexMap[i]
    const b = indexMap[i + 1]
    const c = indexMap[i + 2]
    const addEdge = (x: number, y: number) => {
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

interface TravellerState {
  current: number
  next: number
  t: number
  speed: number
}

function pickNeighbor(adj: number[][], from: number, exclude?: number): number {
  const neighbors = adj[from].filter((n) => n !== exclude)
  return neighbors[Math.floor(Math.random() * neighbors.length)] ?? adj[from][0]
}

function makeTraveller(adj: number[][]): TravellerState {
  const start = Math.floor(Math.random() * adj.length)
  const next = pickNeighbor(adj, start)
  return {
    current: start,
    next,
    t: Math.random(),
    speed: 0.18 + Math.random() * 0.18,
  }
}

const TRAVELLER_COUNT = 18
const TRAVELLER_INDICES = Array.from({ length: TRAVELLER_COUNT }, (_, i) => i)

interface MeshProps {
  reducedMotion: boolean
  detail: number
}

function Mesh({ reducedMotion, detail }: MeshProps) {
  const groupRef = useRef<THREE.Group>(null)
  const travellerRefs = useRef<Array<THREE.Mesh | null>>([])

  const shape = useMemo(() => buildShape(detail), [detail])
  const travellers = useRef<TravellerState[]>(
    Array.from({ length: TRAVELLER_COUNT }, () => makeTraveller(shape.adjacency)),
  )

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return

    if (!reducedMotion) {
      group.rotation.y += delta * 0.08
      group.rotation.x += delta * 0.025
    }

    for (let i = 0; i < travellers.current.length; i++) {
      const traveller = travellers.current[i]
      if (!reducedMotion) {
        traveller.t += traveller.speed * delta
        if (traveller.t >= 1) {
          traveller.t -= 1
          const arrived = traveller.next
          const next = pickNeighbor(shape.adjacency, arrived, traveller.current)
          traveller.current = arrived
          traveller.next = next
          traveller.speed = 0.18 + Math.random() * 0.18
        }
      }

      const ref = travellerRefs.current[i]
      if (ref) {
        const a = shape.vertices[traveller.current]
        const b = shape.vertices[traveller.next]
        ref.position.set(
          a[0] + (b[0] - a[0]) * traveller.t,
          a[1] + (b[1] - a[1]) * traveller.t,
          a[2] + (b[2] - a[2]) * traveller.t,
        )
      }
    }
  })

  return (
    <group ref={groupRef}>
      {shape.edges.map(([a, b], i) => (
        <Line
          key={i}
          points={[shape.vertices[a], shape.vertices[b]]}
          color="#5eead4"
          lineWidth={0.9}
          opacity={0.42}
          transparent
        />
      ))}

      {shape.vertices.map((v, i) => (
        <mesh key={`vertex-${i}`} position={v}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color="#5eead4" opacity={0.75} transparent />
        </mesh>
      ))}

      {TRAVELLER_INDICES.map((i) => (
        <mesh
          key={`trav-${i}`}
          ref={(el) => {
            travellerRefs.current[i] = el
          }}
        >
          <sphereGeometry args={[0.07, 18, 18]} />
          <meshBasicMaterial color="#fcd34d" />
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
  /** subdivision level for the icosahedron — higher = more vertices/edges */
  detail?: number
}

export default function CodeFigure({ detail = 1 }: CodeFigureProps) {
  const reducedMotion = useReducedMotion()

  return (
    <div className={styles.figure}>
      <Canvas
        camera={{ position: [0, 0, 3.6], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Mesh reducedMotion={reducedMotion} detail={detail} />
      </Canvas>
    </div>
  )
}
