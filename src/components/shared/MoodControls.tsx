'use client'

import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from '@/components/face/colour-schemes'
import { SOUND_THEMES } from '@/components/face/sound-themes'
import { MOOD_PRESETS } from '@/components/face/mood-presets'
import styles from './MoodControls.module.css'

type PresetMood = keyof typeof MOOD_PRESETS

const PRESET_MOODS: PresetMood[] = ['happy', 'sad', 'grumpy', 'thinking']

const MOOD_LABELS: Record<PresetMood, string> = {
  happy: '№ 01 — script',
  sad: '№ 02 — thin serif',
  grumpy: '№ 03 — display',
  thinking: '№ 04 — italic serif',
}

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
  const currentScheme = COLOUR_SCHEMES[colourIndex]

  return (
    <div className={styles.controls}>
      <div className={styles.moodGrid}>
        {PRESET_MOODS.map((m) => (
          <button
            key={m}
            type="button"
            className={styles.moodButton}
            onClick={() => onMoodPresetSelect(m)}
            aria-label={m}
            aria-pressed={m === mood}
          >
            <span className={styles.moodLabel}>{MOOD_LABELS[m]}</span>
            <span className={`${styles.moodWord} ${MOOD_FONT_CLASS[m]}`}>{m}</span>
            <span className={styles.moodBar} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className={styles.schemeGroup}>
        <p className={styles.schemeName}>{currentScheme.name}</p>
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
