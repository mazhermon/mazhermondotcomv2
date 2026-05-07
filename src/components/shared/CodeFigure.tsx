'use client'

import { useMemo, useRef, useSyncExternalStore } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import styles from './CodeFigure.module.css'

const PHI = (1 + Math.sqrt(5)) / 2
const INV_PHI = 1 / PHI

// 20 canonical vertices of a regular dodecahedron, normalized so max coord ≈ φ
const VERTICES: [number, number, number][] = [
  [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
  [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1],
  [0, INV_PHI, PHI], [0, INV_PHI, -PHI],
  [0, -INV_PHI, PHI], [0, -INV_PHI, -PHI],
  [INV_PHI, PHI, 0], [INV_PHI, -PHI, 0],
  [-INV_PHI, PHI, 0], [-INV_PHI, -PHI, 0],
  [PHI, 0, INV_PHI], [PHI, 0, -INV_PHI],
  [-PHI, 0, INV_PHI], [-PHI, 0, -INV_PHI],
]

// canonical edge length on a unit-ish dodecahedron is 2/φ
const EDGE_LENGTH = 2 / PHI

function computeEdges(): [number, number][] {
  const edges: [number, number][] = []
  for (let i = 0; i < 20; i++) {
    for (let j = i + 1; j < 20; j++) {
      const dx = VERTICES[i][0] - VERTICES[j][0]
      const dy = VERTICES[i][1] - VERTICES[j][1]
      const dz = VERTICES[i][2] - VERTICES[j][2]
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz)
      if (Math.abs(d - EDGE_LENGTH) < 0.001) edges.push([i, j])
    }
  }
  return edges
}

function buildAdjacency(edges: [number, number][]): number[][] {
  const adj: number[][] = Array.from({ length: 20 }, () => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  return adj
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
  const start = Math.floor(Math.random() * 20)
  const next = pickNeighbor(adj, start)
  return {
    current: start,
    next,
    t: Math.random(),
    speed: 0.35 + Math.random() * 0.35,
  }
}

const TRAVELLER_COUNT = 12
const TRAVELLER_INDICES = Array.from({ length: TRAVELLER_COUNT }, (_, i) => i)

function Mesh({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const travellerRefs = useRef<Array<THREE.Mesh | null>>([])

  const edges = useMemo(() => computeEdges(), [])
  const adjacency = useMemo(() => buildAdjacency(edges), [edges])
  const travellers = useRef<TravellerState[]>(
    Array.from({ length: TRAVELLER_COUNT }, () => makeTraveller(adjacency)),
  )

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return

    if (!reducedMotion) {
      group.rotation.y += delta * 0.18
      group.rotation.x += delta * 0.06
    }

    for (let i = 0; i < travellers.current.length; i++) {
      const traveller = travellers.current[i]
      if (!reducedMotion) {
        traveller.t += traveller.speed * delta
        if (traveller.t >= 1) {
          traveller.t -= 1
          const arrived = traveller.next
          const next = pickNeighbor(adjacency, arrived, traveller.current)
          traveller.current = arrived
          traveller.next = next
          traveller.speed = 0.35 + Math.random() * 0.35
        }
      }

      const ref = travellerRefs.current[i]
      if (ref) {
        const a = VERTICES[traveller.current]
        const b = VERTICES[traveller.next]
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
      {edges.map(([a, b], i) => (
        <Line
          key={i}
          points={[VERTICES[a], VERTICES[b]]}
          color="#5eead4"
          lineWidth={1.1}
          opacity={0.5}
          transparent
        />
      ))}

      {VERTICES.map((v, i) => (
        <mesh key={`vertex-${i}`} position={v}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color="#5eead4" />
        </mesh>
      ))}

      {TRAVELLER_INDICES.map((i) => (
        <mesh
          key={`trav-${i}`}
          ref={(el) => {
            travellerRefs.current[i] = el
          }}
        >
          <sphereGeometry args={[0.085, 18, 18]} />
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

export default function CodeFigure() {
  const reducedMotion = useReducedMotion()

  return (
    <div className={styles.figure}>
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Mesh reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  )
}
