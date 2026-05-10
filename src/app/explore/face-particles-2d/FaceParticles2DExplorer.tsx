'use client'

import { useState } from 'react'
import FaceParticles2D from '@/components/face-experiments/FaceParticles2D'
import styles from './page.module.css'

export default function FaceParticles2DExplorer() {
  const [count, setCount] = useState(1400)
  const [radius, setRadius] = useState(1.6)
  // Re-mount the canvas to fully reseed.
  const [resetKey, setResetKey] = useState(0)

  return (
    <main className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>§ explore — face particles · 2d canvas</span>
        <h1 className={styles.title}>Build the face from particles.</h1>
        <p className={styles.lede}>
          Each particle has a target point sampled along the original SVG paths.
          Particles spawn off-screen, fly inward, and settle into the face.
          Click anywhere on the canvas to scatter — they re-form on their own.
          Pure Canvas2D, no Three.js.
        </p>
      </header>

      <section className={styles.stage}>
        <FaceParticles2D
          key={resetKey}
          count={count}
          radius={radius}
        />
      </section>

      <aside className={styles.panel}>
        <div className={styles.controls}>
          <label className={styles.range}>
            Particles
            <input
              type="range"
              min={300}
              max={3000}
              step={50}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
            <span className={styles.rangeValue}>{count}</span>
          </label>
          <label className={styles.range}>
            Radius (px)
            <input
              type="range"
              min={0.6}
              max={4}
              step={0.1}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            />
            <span className={styles.rangeValue}>{radius.toFixed(1)}</span>
          </label>
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            style={{
              padding: '0.55rem 1rem',
              border: '1px solid rgba(244, 169, 58, 0.45)',
              background: 'transparent',
              color: '#f4a93a',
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
          Notes: this version draws each particle as a Canvas2D <code>arc()</code>.
          Cheap and predictable. The translucent background fill creates the
          gentle motion-trail look — drop alpha to 1 for hard particles.
        </p>
      </aside>
    </main>
  )
}
