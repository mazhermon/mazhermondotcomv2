'use client'

import { useState, useCallback, type CSSProperties } from 'react'
import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from '@/components/face/colour-schemes'
import { getSoundTheme } from '@/components/face/sound-themes'
import { MOOD_PRESETS } from '@/components/face/mood-presets'
import { useFaceAudio } from '@/components/face/use-face-audio'
import { schemeTokens } from '@/lib/scheme-tokens'
import Hero from './Hero'
import styles from './HomeShell.module.css'

export default function HomeShell() {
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

  const handleSchemeChange = useCallback(
    (i: number) => {
      if (i !== colourIndex) setColourIndex(i)
    },
    [colourIndex],
  )

  const tokens = schemeTokens(COLOUR_SCHEMES[colourIndex]) as CSSProperties

  return (
    <div data-home-shell className={styles.shell} style={tokens}>
      <span
        id="face-announcer"
        aria-live="polite"
        aria-atomic="true"
        className="visually-hidden"
      />
      <Hero
        mood={mood}
        colourIndex={colourIndex}
        flipKey={flipKey}
        onMoodChange={setMood}
        onSchemeChange={handleSchemeChange}
        onMoodPresetSelect={handleMoodPresetSelect}
        onSchemeSelect={handleSchemeSelect}
        playNote={playNote}
      />
      <h2 style={{ position: 'absolute', left: -9999 }}>Code</h2>
      <h2 style={{ position: 'absolute', left: -9999 }}>Music</h2>
      <h2 style={{ position: 'absolute', left: -9999 }}>Mazmatics</h2>
      <h2 style={{ position: 'absolute', left: -9999 }}>Drawing</h2>
    </div>
  )
}
