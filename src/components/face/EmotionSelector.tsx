'use client'

import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from './colour-schemes'
import { SOUND_THEMES } from './sound-themes'
import { MOOD_PRESETS } from './mood-presets'
import styles from './EmotionSelector.module.css'

type PresetMood = keyof typeof MOOD_PRESETS

const MOOD_ICONS: Record<PresetMood, React.ReactNode> = {
  happy: (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="#aaa" strokeWidth="3"/>
      <circle cx="14" cy="17" r="2" fill="#aaa"/>
      <circle cx="26" cy="17" r="2" fill="#aaa"/>
      <path d="M13 24 Q20 30 27 24" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  ),
  sad: (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="#aaa" strokeWidth="3"/>
      <circle cx="14" cy="18" r="2" fill="#aaa"/>
      <circle cx="26" cy="18" r="2" fill="#aaa"/>
      <path d="M13 28 Q20 22 27 28" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
      <path d="M11 13 Q14 11 17 13" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
      <path d="M23 13 Q26 11 29 13" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  ),
  grumpy: (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="#aaa" strokeWidth="3"/>
      <circle cx="14" cy="20" r="2" fill="#aaa"/>
      <circle cx="26" cy="20" r="2" fill="#aaa"/>
      <path d="M13 28 Q20 23 27 28" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
      <path d="M11 14 L17 17" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
      <path d="M29 14 L23 17" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  ),
  thinking: (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="#aaa" strokeWidth="3"/>
      <circle cx="14" cy="20" r="2" fill="#aaa"/>
      <circle cx="26" cy="20" r="2" fill="#aaa"/>
      <path d="M14 27 L26 27" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
      <path d="M11 14 Q14 10 17 14" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
      <path d="M23 14 Q26 10 29 14" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  ),
}

const PRESET_MOODS: PresetMood[] = ['happy', 'sad', 'grumpy', 'thinking']

interface EmotionSelectorProps {
  mood: Mood
  colourIndex: number
  onMoodPresetSelect: (mood: Mood) => void
  onSchemeSelect: (i: number) => void
}

export default function EmotionSelector({ mood, colourIndex, onMoodPresetSelect, onSchemeSelect }: EmotionSelectorProps) {
  const currentScheme = COLOUR_SCHEMES[colourIndex]

  return (
    <div className={styles.selector}>
      <p className={styles.label}>sometimes I am: <strong>{mood}</strong></p>
      <div className={styles.moodGrid}>
        {PRESET_MOODS.map((m) => (
          <button
            key={m}
            className={styles.moodButton}
            style={{ backgroundColor: currentScheme.feature }}
            onClick={() => onMoodPresetSelect(m)}
            aria-label={m}
            aria-pressed={m === mood}
          >
            {MOOD_ICONS[m]}
          </button>
        ))}
      </div>
      <div className={styles.schemeGroup}>
        <p className={styles.schemeName}>{currentScheme.name}</p>
        <div className={styles.swatchRow}>
          {COLOUR_SCHEMES.map((scheme, i) => (
            <button
              key={scheme.name}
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
