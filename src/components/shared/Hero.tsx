'use client'

import { useRef } from 'react'
import type { Mood } from '@/lib/types'
import MazFace from '@/components/face/MazFace'
import MoodLockup from './MoodLockup'
import MoodControls from './MoodControls'
import styles from './Hero.module.css'

// Flip animation is parked for now — turn this back on to restore the
// scaleX(-1) mirror flip on cheek-click and mood-preset selection.
const FLIP_ENABLED = false

interface HeroProps {
  mood: Mood
  colourIndex: number
  flipKey: number
  onMoodChange: (m: Mood) => void
  onSchemeChange: (i: number) => void
  onMoodPresetSelect: (m: Mood) => void
  onSchemeSelect: (i: number) => void
  playNote: (i: number) => void
}

export default function Hero({
  mood,
  colourIndex,
  flipKey,
  onMoodChange,
  onSchemeChange,
  onMoodPresetSelect,
  onSchemeSelect,
  playNote,
}: HeroProps) {
  const heroRef = useRef<HTMLElement>(null)

  return (
    <section ref={heroRef} className={styles.hero}>
      <div className={styles.faceColumn}>
        <MazFace
          heroRef={heroRef}
          mood={mood}
          colourIndex={colourIndex}
          flipKey={flipKey}
          onMoodChange={onMoodChange}
          onSchemeChange={onSchemeChange}
          playNote={playNote}
          flipEnabled={FLIP_ENABLED}
        />
      </div>
      <div className={styles.textColumn}>
        <MoodLockup mood={mood} playNote={playNote} />
        <div className={styles.controls}>
          <MoodControls
            mood={mood}
            colourIndex={colourIndex}
            onMoodPresetSelect={onMoodPresetSelect}
            onSchemeSelect={onSchemeSelect}
          />
        </div>
      </div>
    </section>
  )
}
