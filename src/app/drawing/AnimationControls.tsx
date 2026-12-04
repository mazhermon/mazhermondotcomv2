'use client'

import { useEffect, useState } from 'react'
import styles from './AnimationControls.module.css'

/**
 * A small developer-facing panel that exposes the entry-animation knobs
 * as CSS custom properties on `:root`. Changes apply live to anything
 * that animates in next, plus a "replay visible" button.
 *
 * Stored in localStorage so the chosen settings survive a refresh.
 */

const EASINGS: Record<string, string> = {
  'expo-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
  natural: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  material: 'cubic-bezier(0.4, 0, 0.2, 1)',
  settle: 'cubic-bezier(0.5, 1.2, 0.5, 1)',
  'soft-spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  drop: 'cubic-bezier(0.55, 0.08, 0.68, 0.53)',
}

const DEFAULTS = {
  duration: 1.4,
  distance: 80,
  rotation: 14,
  easing: 'expo-out' as keyof typeof EASINGS,
}

function readNum(key: string, fallback: number): number {
  if (typeof window === 'undefined') return fallback
  const v = window.localStorage.getItem(key)
  return v ? parseFloat(v) : fallback
}

function readStr(key: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return window.localStorage.getItem(key) ?? fallback
}

export default function AnimationControls() {
  const [open, setOpen] = useState(false)
  const [duration, setDuration] = useState(DEFAULTS.duration)
  const [distance, setDistance] = useState(DEFAULTS.distance)
  const [rotation, setRotation] = useState(DEFAULTS.rotation)
  const [easing, setEasing] = useState<string>(DEFAULTS.easing)

  // Restore persisted values on mount — read from localStorage after mount
  // (not in a lazy initializer) so SSR and first paint match before syncing.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setDuration(readNum('dt-anim-duration', DEFAULTS.duration))
    setDistance(readNum('dt-anim-distance', DEFAULTS.distance))
    setRotation(readNum('dt-anim-rotation', DEFAULTS.rotation))
    setEasing(readStr('dt-anim-easing', DEFAULTS.easing))
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  // Push values into CSS variables and persist them.
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--anim-duration', `${duration}s`)
    root.style.setProperty('--anim-distance', `${distance}px`)
    root.style.setProperty('--anim-rotation', `${rotation}deg`)
    root.style.setProperty(
      '--anim-easing',
      EASINGS[easing] ?? EASINGS['expo-out'],
    )
    window.localStorage.setItem('dt-anim-duration', String(duration))
    window.localStorage.setItem('dt-anim-distance', String(distance))
    window.localStorage.setItem('dt-anim-rotation', String(rotation))
    window.localStorage.setItem('dt-anim-easing', easing)
  }, [duration, distance, rotation, easing])

  function replay() {
    // Strip in-view from everything, then add it back for elements that
    // currently sit in the viewport so the animation re-fires with the
    // updated CSS values.
    const items = Array.from(
      document.querySelectorAll<HTMLElement>('[data-animate]'),
    )
    items.forEach((el) => el.classList.remove('in-view'))
    void document.body.offsetHeight // force reflow
    requestAnimationFrame(() => {
      items.forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top < window.innerHeight - 60 && r.bottom > 60) {
          el.classList.add('in-view')
        }
      })
    })
  }

  function reset() {
    setDuration(DEFAULTS.duration)
    setDistance(DEFAULTS.distance)
    setRotation(DEFAULTS.rotation)
    setEasing(DEFAULTS.easing)
  }

  return (
    <div className={`${styles.panel} ${open ? styles.panelOpen : ''}`}>
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="anim-controls-body"
      >
        {open ? '× motion' : '⚙ motion'}
      </button>

      {open && (
        <div id="anim-controls-body" className={styles.body}>
          <label className={styles.row}>
            <span className={styles.label}>duration</span>
            <input
              type="range"
              min="0.3"
              max="3"
              step="0.05"
              value={duration}
              onChange={(e) => setDuration(parseFloat(e.target.value))}
            />
            <output className={styles.out}>{duration.toFixed(2)}s</output>
          </label>

          <label className={styles.row}>
            <span className={styles.label}>distance</span>
            <input
              type="range"
              min="0"
              max="240"
              step="2"
              value={distance}
              onChange={(e) => setDistance(parseFloat(e.target.value))}
            />
            <output className={styles.out}>{distance}px</output>
          </label>

          <label className={styles.row}>
            <span className={styles.label}>rotation</span>
            <input
              type="range"
              min="0"
              max="40"
              step="1"
              value={rotation}
              onChange={(e) => setRotation(parseFloat(e.target.value))}
            />
            <output className={styles.out}>{rotation}°</output>
          </label>

          <label className={styles.row}>
            <span className={styles.label}>easing</span>
            <select
              value={easing}
              onChange={(e) => setEasing(e.target.value)}
              className={styles.select}
            >
              {Object.keys(EASINGS).map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.buttons}>
            <button type="button" className={styles.btn} onClick={replay}>
              replay visible
            </button>
            <button type="button" className={styles.btnGhost} onClick={reset}>
              reset
            </button>
          </div>

          <p className={styles.note}>
            ~1 in 4 papers animates. Adjust knobs, hit replay.
          </p>
        </div>
      )}
    </div>
  )
}
