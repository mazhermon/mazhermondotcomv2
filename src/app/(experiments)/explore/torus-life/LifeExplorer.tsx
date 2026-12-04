'use client'

import { useCallback, useState } from 'react'
import LifeFigure, { SOUND_THEMES } from '@/components/shared/LifeFigure'
import styles from './page.module.css'

export default function LifeExplorer() {
  const [population, setPopulation] = useState(0)
  const [seed, setSeed] = useState(40)
  const [resetSignal, setResetSignal] = useState(0)
  const [themeId, setThemeId] = useState(SOUND_THEMES[0].id)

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
          shatter into the full palette. Different colours merge, growing bigger
          and slower with each generation. Click any dot to break it.
        </p>
      </header>

      <section className={styles.stage}>
        <LifeFigure
          initialDotCount={seed}
          onPopulationChange={setPopulation}
          resetSignal={resetSignal}
          themeId={themeId}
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
              max={150}
              step={2}
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
            />
            <span className={styles.rangeValue}>{seed}</span>
          </label>
          <button type="button" className={styles.resetBtn} onClick={reset}>
            Reset world
          </button>
          <fieldset className={styles.themes}>
            <legend>Sound theme</legend>
            <div className={styles.themeList}>
              {SOUND_THEMES.map((t) => (
                <label
                  key={t.id}
                  className={`${styles.themeOption}${
                    themeId === t.id ? ` ${styles.themeOptionActive}` : ''
                  }`}
                  title={t.description}
                >
                  <input
                    type="radio"
                    name="sound-theme"
                    value={t.id}
                    checked={themeId === t.id}
                    onChange={() => setThemeId(t.id)}
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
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
