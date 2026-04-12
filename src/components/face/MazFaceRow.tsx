'use client'

import { useRef, useState, useCallback } from 'react'
import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from './colour-schemes'
import { getSoundTheme } from './sound-themes'
import { useFaceAudio } from './use-face-audio'
import MazFace from './MazFace'
import EmotionSelector from './EmotionSelector'
import styles from './MazFaceRow.module.css'

export default function MazFaceRow() {
  const heroRef = useRef<HTMLElement>(null)
  const [mood, setMood] = useState<Mood>('happy')
  const [schemeIndex, setSchemeIndex] = useState(0)

  const soundTheme = getSoundTheme(schemeIndex)
  const { playNote } = useFaceAudio(soundTheme, mood)

  const announce = useCallback((message: string) => {
    const el = document.getElementById('face-announcer')
    if (el) el.textContent = message
  }, [])

  const handleMoodChange = useCallback(
    (nextMood: Mood) => {
      setMood(nextMood)
      playNote(0)
      announce(`Expression changed to ${nextMood}`)
    },
    [playNote, announce],
  )

  return (
    <section ref={heroRef} className={styles.row}>
      <div className={styles.faceWrapper}>
        <MazFace
          heroRef={heroRef}
          mood={mood}
          schemeIndex={schemeIndex}
          onMoodChange={setMood}
          onSchemeChange={(i) => {
            if (i !== schemeIndex) setSchemeIndex(i)
          }}
          playNote={playNote}
        />
      </div>
      <div className={styles.selectorWrapper}>
        <EmotionSelector
          mood={mood}
          schemeIndex={schemeIndex}
          onSelect={(i) => {
            if (i !== schemeIndex) setSchemeIndex(i)
          }}
          onMoodChange={handleMoodChange}
        />
      </div>
    </section>
  )
}
