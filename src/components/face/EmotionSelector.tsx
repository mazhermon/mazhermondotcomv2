'use client'

import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from './colour-schemes'
import { SOUND_THEMES } from './sound-themes'
import styles from './EmotionSelector.module.css'

interface EmotionSelectorProps {
  mood: Mood
  schemeIndex: number
  onSelect: (index: number) => void
}

export default function EmotionSelector({ mood, schemeIndex, onSelect }: EmotionSelectorProps) {
  return (
    <div className={styles.selector}>
      <p className={styles.label}>sometimes I am: {mood}</p>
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
