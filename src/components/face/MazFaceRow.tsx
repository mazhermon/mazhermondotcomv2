'use client'

import { useRef, useState, useCallback } from 'react'
import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from './colour-schemes'
import { getSoundTheme, SOUND_THEMES } from './sound-themes'
import { MOOD_PRESETS } from './mood-presets'
import { useFaceAudio } from './use-face-audio'
import MazFace from './MazFace'
import EmotionSelector from './EmotionSelector'
import styles from './MazFaceRow.module.css'

export default function MazFaceRow() {
  const heroRef = useRef<HTMLElement>(null)
  const [mood, setMood] = useState<Mood>('happy')
  const [colourIndex, setColourIndex] = useState(0)
  const [soundIndex, setSoundIndex] = useState(0)
  const [flipKey, setFlipKey] = useState(0)

  const soundTheme = getSoundTheme(soundIndex)
  const { playNote } = useFaceAudio(soundTheme, mood)

  const announce = useCallback((message: string) => {
    const el = document.getElementById('face-announcer')
    if (el) el.textContent = message
  }, [])

  const handleMoodPresetSelect = useCallback(
    (nextMood: Mood) => {
      const preset = MOOD_PRESETS[nextMood]
      setMood(nextMood)
      setColourIndex(preset.colourIndex)
      setSoundIndex(preset.soundIndex)
      setFlipKey((k) => k + 1)
      announce(`Expression changed to ${nextMood}`)
    },
    [announce],
  )

  const handleSchemeSelect = useCallback(
    (i: number) => {
      if (i !== colourIndex) {
        setColourIndex(i)
        setSoundIndex(i)
      }
    },
    [colourIndex],
  )

  return (
    <section ref={heroRef} className={styles.row}>
      <div className={styles.themeDebugBox}>
        <div>Colour: {COLOUR_SCHEMES[colourIndex].name}</div>
        <div>Sound: {SOUND_THEMES[soundIndex].name}</div>
        <div>Emotion: {mood}</div>
      </div>
      <div className={styles.faceWrapper}>
        <MazFace
          heroRef={heroRef}
          mood={mood}
          colourIndex={colourIndex}
          flipKey={flipKey}
          onMoodChange={setMood}
          onSchemeChange={(i) => {
            if (i !== colourIndex) setColourIndex(i)
          }}
          playNote={playNote}
        />
      </div>
      <div className={styles.selectorWrapper}>
        <EmotionSelector
          mood={mood}
          colourIndex={colourIndex}
          onMoodPresetSelect={handleMoodPresetSelect}
          onSchemeSelect={handleSchemeSelect}
        />
      </div>
    </section>
  )
}
