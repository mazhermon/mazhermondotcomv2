'use client'

import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from '@/components/face/colour-schemes'
import { SOUND_THEMES } from '@/components/face/sound-themes'
import { MOOD_PRESETS } from '@/components/face/mood-presets'
import styles from './MoodControls.module.css'

type PresetMood = keyof typeof MOOD_PRESETS

const PRESET_MOODS: PresetMood[] = ['happy', 'sad', 'grumpy', 'thinking']

const MOOD_FONT_CLASS: Record<PresetMood, string> = {
  happy: styles.happy,
  sad: styles.sad,
  grumpy: styles.grumpy,
  thinking: styles.thinking,
}

interface MoodControlsProps {
  mood: Mood
  colourIndex: number
  onMoodPresetSelect: (mood: Mood) => void
  onSchemeSelect: (i: number) => void
}

export default function MoodControls({
  mood,
  colourIndex,
  onMoodPresetSelect,
  onSchemeSelect,
}: MoodControlsProps) {
  return (
    <div className={styles.controls}>
      <div className={styles.moodRow} role="radiogroup" aria-label="Mood">
        {PRESET_MOODS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            className={`${styles.moodButton} ${MOOD_FONT_CLASS[m]}`}
            onClick={() => onMoodPresetSelect(m)}
            aria-checked={m === mood}
          >
            {m}
          </button>
        ))}
      </div>
      <div className={styles.schemeGroup}>
        <div className={styles.swatchRow}>
          {COLOUR_SCHEMES.map((scheme, i) => (
            <button
              key={scheme.name}
              type="button"
              className={styles.swatch}
              style={{ backgroundColor: scheme.feature }}
              onClick={() => onSchemeSelect(i)}
              aria-label={`${scheme.name} / ${SOUND_THEMES[i].name}`}
              aria-pressed={i === colourIndex}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
