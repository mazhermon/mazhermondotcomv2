'use client'

import type { Mood } from '@/lib/types'
import { MOODS } from '@/lib/types'
import { COLOUR_SCHEMES } from './colour-schemes'
import { SOUND_THEMES } from './sound-themes'
import styles from './EmotionSelector.module.css'

interface EmotionSelectorProps {
  mood: Mood
  schemeIndex: number
  onSelect: (index: number) => void
  onMoodChange: (mood: Mood) => void
}

export default function EmotionSelector({ mood, schemeIndex, onSelect, onMoodChange }: EmotionSelectorProps) {
  const featureColour = COLOUR_SCHEMES[schemeIndex].feature

  return (
    <div className={styles.selector}>
      <p className={styles.label}>sometimes I am: {mood}</p>
      <div className={styles.moodRow}>
        {MOODS.map((m) => (
          <button
            key={m}
            className={styles.moodButton}
            style={{ color: featureColour }}
            onClick={() => onMoodChange(m)}
            aria-label={m}
            aria-pressed={m === mood}
          >
            {m}
          </button>
        ))}
      </div>
      <div className={styles.grid}>
        {COLOUR_SCHEMES.map((scheme, i) => (
          <button
            key={scheme.name}
            className={styles.button}
            style={{ backgroundColor: scheme.feature }}
            onClick={() => onSelect(i)}
            aria-label={`${scheme.name} / ${SOUND_THEMES[i].name}`}
            aria-pressed={i === schemeIndex}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  )
}
