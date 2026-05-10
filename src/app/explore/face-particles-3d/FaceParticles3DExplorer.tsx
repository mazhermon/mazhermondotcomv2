'use client'

import { useState } from 'react'
import FaceParticles3D from '@/components/face-experiments/FaceParticles3D'
import styles from './page.module.css'

export default function FaceParticles3DExplorer() {
  const [count, setCount] = useState(5000)
  const [radius, setRadius] = useState(0.018)
  const [depth, setDepth] = useState(0.35)
  const [resetKey, setResetKey] = useState(0)

  return (
    <main className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>§ explore — face particles · 3d</span>
        <h1 className={styles.title}>Face from particles, in space.</h1>
        <p className={styles.lede}>
          Same rasterised target pool as the 2D version. Each particle is
          an instanced sphere coloured by its source pixel. Depth is
          assigned per region by looking at the pixel colour — hair and
          shirt sit back, glasses pull forward — so the face has real
          thickness. Drag to rotate (clamped to ±30°). Click inside the
          canvas to push particles away.
        </p>
      </header>

      <section className={styles.stage}>
        <FaceParticles3D
          key={resetKey}
          count={count}
          radius={radius}
          depth={depth}
        />
      </section>

      <aside className={styles.panel}>
        <div className={styles.controls}>
          <label className={styles.range}>
            Particles
            <input
              type="range"
              min={500}
              max={12000}
              step={250}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
            <span className={styles.rangeValue}>{count}</span>
          </label>
          <label className={styles.range}>
            Particle radius
            <input
              type="range"
              min={0.008}
              max={0.06}
              step={0.002}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            />
            <span className={styles.rangeValue}>{radius.toFixed(3)}</span>
          </label>
          <label className={styles.range}>
            Depth amount
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={depth}
              onChange={(e) => setDepth(Number(e.target.value))}
            />
            <span className={styles.rangeValue}>{depth.toFixed(2)}</span>
          </label>
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            style={{
              padding: '0.55rem 1rem',
              border: '1px solid rgba(109, 255, 216, 0.4)',
              background: 'transparent',
              color: '#6dffd8',
              borderRadius: 999,
              fontFamily: 'var(--font-display)',
              fontSize: '0.7rem',
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Reseed
          </button>
        </div>
        <p className={styles.notes}>
          Notes: one InstancedMesh, custom <code>aDotColor</code> attribute,
          tiny ShaderMaterial that maps it to fragment color. The face yaws
          slightly so the depth reads.
        </p>
      </aside>
    </main>
  )
}
