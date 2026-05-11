'use client'

import type { Mood } from '@/lib/types'
import { MOOD_PRESETS } from '@/components/face/mood-presets'
import styles from './MoodControls.module.css'

export type FaceView = 'sketch' | 'particles2d' | 'particles3d'

type PresetMood = keyof typeof MOOD_PRESETS

const PRESET_MOODS: PresetMood[] = ['happy', 'sad', 'grumpy', 'thinking']

interface MoodControlsProps {
  mood: Mood
  view: FaceView
  onMoodPresetSelect: (mood: Mood) => void
  onViewChange: (view: FaceView) => void
}

export default function MoodControls({
  mood,
  view,
  onMoodPresetSelect,
  onViewChange,
}: MoodControlsProps) {
  return (
    <div className={styles.controls}>
      <p className={styles.label} id="mood-label">
        sometimes I am:
      </p>
      <div
        className={styles.moodRow}
        role="radiogroup"
        aria-labelledby="mood-label"
      >
        {PRESET_MOODS.map((m) => {
          const active = view === 'sketch' && m === mood
          return (
            <button
              key={m}
              type="button"
              role="radio"
              className={styles.moodButton}
              onClick={() => onMoodPresetSelect(m)}
              aria-checked={active}
            >
              {m}
            </button>
          )
        })}
        <span className={styles.moodSeparator} aria-hidden="true">·</span>
        {/* Two extra mood words that flip the face into particle territory. */}
        <button
          type="button"
          role="radio"
          className={`${styles.moodButton} ${styles.moodAlt}`}
          onClick={() => onViewChange('particles2d')}
          aria-checked={view === 'particles2d'}
        >
          dotty
        </button>
        <button
          type="button"
          role="radio"
          className={`${styles.moodButton} ${styles.moodAlt}`}
          onClick={() => onViewChange('particles3d')}
          aria-checked={view === 'particles3d'}
        >
          spacey
        </button>
      </div>
    </div>
  )
}
