'use client'

import { useCallback, useState } from 'react'
import LifeFigure from '@/components/shared/LifeFigure'
import styles from './page.module.css'

export default function LifeExplorer() {
  const [population, setPopulation] = useState(0)
  const [seed, setSeed] = useState(22)
  const [resetSignal, setResetSignal] = useState(0)

  const reset = useCallback(() => {
    setResetSignal((n) => n + 1)
  }, [])

  return (
    <main className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>§ explore — torus life</span>
        <h1 className={styles.title}>Game of dots, on a knot.</h1>
        <p className={styles.lede}>
          Coloured beads travel the wireframe of a torus knot. Same colours
          shatter into the full palette. Different colours merge, growing
          bigger and slower with each generation. Click any dot to break it.
        </p>
      </header>

      <section className={styles.stage}>
        <LifeFigure
          initialDotCount={seed}
          onPopulationChange={setPopulation}
          resetSignal={resetSignal}
        />
      </section>

      <aside className={styles.panel}>
        <dl className={styles.stats}>
          <div>
            <dt>Population</dt>
            <dd>{population}</dd>
          </div>
          <div>
            <dt>Seed count</dt>
            <dd>{seed}</dd>
          </div>
        </dl>
        <div className={styles.controls}>
          <label className={styles.range}>
            Initial dots
            <input
              type="range"
              min={4}
              max={500}
              step={2}
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
            />
            <span className={styles.rangeValue}>{seed}</span>
          </label>
          <button type="button" className={styles.resetBtn} onClick={reset}>
            Reset world
          </button>
        </div>
        <ul className={styles.legend}>
          <li>
            <span className={styles.swatch} style={{ background: '#f24752' }} />
            <span>red · C</span>
          </li>
          <li>
            <span className={styles.swatch} style={{ background: '#f78f38' }} />
            <span>orange · D</span>
          </li>
          <li>
            <span className={styles.swatch} style={{ background: '#f5d448' }} />
            <span>yellow · E</span>
          </li>
          <li>
            <span className={styles.swatch} style={{ background: '#73d36b' }} />
            <span>green · F</span>
          </li>
          <li>
            <span className={styles.swatch} style={{ background: '#52c7dc' }} />
            <span>cyan · G</span>
          </li>
          <li>
            <span className={styles.swatch} style={{ background: '#6c8df3' }} />
            <span>blue · A</span>
          </li>
          <li>
            <span className={styles.swatch} style={{ background: '#c773eb' }} />
            <span>magenta · B</span>
          </li>
        </ul>
        <p className={styles.notes}>
          Bigger dots travel slower. Mixed dots fade out of the chord scale —
          their merge tone is the average of their parents.
        </p>
      </aside>
    </main>
  )
}
