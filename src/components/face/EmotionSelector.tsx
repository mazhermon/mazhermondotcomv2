'use client'

import type { Mood } from '@/lib/types'
import { MOODS } from '@/lib/types'
import { COLOUR_SCHEMES } from './colour-schemes'
import { SOUND_THEMES } from './sound-themes'
import styles from './EmotionSelector.module.css'

const MOOD_ICONS: Record<Mood, React.ReactNode> = {
  happy: (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="#aaa" strokeWidth="2"/>
      <circle cx="14" cy="17" r="2" fill="#aaa"/>
      <circle cx="26" cy="17" r="2" fill="#aaa"/>
      <path d="M13 24 Q20 30 27 24" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  sad: (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="#aaa" strokeWidth="2"/>
      <circle cx="14" cy="18" r="2" fill="#aaa"/>
      <circle cx="26" cy="18" r="2" fill="#aaa"/>
      <path d="M13 28 Q20 22 27 28" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
      <path d="M11 13 Q14 11 17 13" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
      <path d="M23 13 Q26 11 29 13" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  thoughtful: (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M6 7 Q6 3 10 3 L30 3 Q34 3 34 7 L34 25 Q34 29 30 29 L24 29 L20 35 L16 29 L10 29 Q6 29 6 25 Z" stroke="#aaa" strokeWidth="2" strokeLinejoin="round"/>
      <circle cx="13" cy="16" r="2.5" fill="#aaa"/>
      <circle cx="20" cy="16" r="2.5" fill="#aaa"/>
      <circle cx="27" cy="16" r="2.5" fill="#aaa"/>
    </svg>
  ),
  grumpy: (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="#aaa" strokeWidth="2"/>
      <circle cx="14" cy="20" r="2" fill="#aaa"/>
      <circle cx="26" cy="20" r="2" fill="#aaa"/>
      <path d="M13 28 Q20 23 27 28" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
      <path d="M11 14 L17 17" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
      <path d="M29 14 L23 17" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  thinking: (
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="#aaa" strokeWidth="2"/>
      <circle cx="14" cy="20" r="2" fill="#aaa"/>
      <circle cx="26" cy="20" r="2" fill="#aaa"/>
      <path d="M14 27 L26 27" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
      <path d="M11 14 Q14 10 17 14" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
      <path d="M23 14 Q26 10 29 14" stroke="#aaa" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
}

interface EmotionSelectorProps {
  mood: Mood
  schemeIndex: number
  onSelect: (index: number) => void
  onMoodChange: (mood: Mood) => void
}

export default function EmotionSelector({ mood, schemeIndex, onSelect, onMoodChange }: EmotionSelectorProps) {
  return (
    <div className={styles.selector}>
      <p className={styles.label}>sometimes I am: {mood}</p>
      <div className={styles.moodRow}>
        {MOODS.map((m) => (
          <button
            key={m}
            className={styles.moodButton}
            onClick={() => onMoodChange(m)}
            aria-label={m}
            aria-pressed={m === mood}
          >
            {MOOD_ICONS[m]}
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
