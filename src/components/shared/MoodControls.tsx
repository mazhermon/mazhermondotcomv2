'use client'

import type { Mood } from '@/lib/types'
import { MOOD_PRESETS } from '@/components/face/mood-presets'
import styles from './MoodControls.module.css'

type PresetMood = keyof typeof MOOD_PRESETS

const PRESET_MOODS: PresetMood[] = ['happy', 'sad', 'grumpy', 'thinking']

interface MoodControlsProps {
  mood: Mood
  onMoodPresetSelect: (mood: Mood) => void
}

export default function MoodControls({
  mood,
  onMoodPresetSelect,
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
        {PRESET_MOODS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            className={styles.moodButton}
            onClick={() => onMoodPresetSelect(m)}
            aria-checked={m === mood}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}
