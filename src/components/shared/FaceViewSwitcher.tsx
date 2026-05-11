'use client'

import styles from './FaceViewSwitcher.module.css'

export type FaceView = 'sketch' | 'particles2d' | 'particles3d'

interface FaceViewSwitcherProps {
  view: FaceView
  onChange: (v: FaceView) => void
}

const VIEWS: { id: FaceView; label: string; hint: string }[] = [
  { id: 'sketch', label: 'Sketch', hint: 'The drawn face' },
  { id: 'particles2d', label: '2D dust', hint: 'Pixel-particle reconstruction' },
  { id: 'particles3d', label: '3D dust', hint: 'Same, with depth + drag' },
]

export default function FaceViewSwitcher({ view, onChange }: FaceViewSwitcherProps) {
  return (
    <div className={styles.row} role="radiogroup" aria-label="Face render">
      {VIEWS.map((v) => (
        <button
          key={v.id}
          type="button"
          role="radio"
          aria-checked={view === v.id}
          aria-label={`${v.label}: ${v.hint}`}
          className={`${styles.btn}${view === v.id ? ` ${styles.btnActive}` : ''}`}
          onClick={() => onChange(v.id)}
        >
          {v.label}
        </button>
      ))}
    </div>
  )
}

export type FaceVibe = 'calm' | 'spacey' | 'neon'

const VIBES: { id: FaceVibe; label: string }[] = [
  { id: 'calm', label: 'Calm' },
  { id: 'spacey', label: 'Spacey' },
  { id: 'neon', label: 'Neon' },
]

interface FaceVibeSwitcherProps {
  vibe: FaceVibe
  onChange: (v: FaceVibe) => void
}

export function FaceVibeSwitcher({ vibe, onChange }: FaceVibeSwitcherProps) {
  return (
    <div className={styles.row} role="radiogroup" aria-label="Particle vibe">
      {VIBES.map((v) => (
        <button
          key={v.id}
          type="button"
          role="radio"
          aria-checked={vibe === v.id}
          className={`${styles.btn} ${styles.btnVibe}${vibe === v.id ? ` ${styles.btnVibeActive}` : ''}`}
          onClick={() => onChange(v.id)}
        >
          {v.label}
        </button>
      ))}
    </div>
  )
}
