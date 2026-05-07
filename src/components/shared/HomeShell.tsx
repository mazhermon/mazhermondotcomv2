'use client'

import { useState, useCallback, type CSSProperties } from 'react'
import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from '@/components/face/colour-schemes'
import { getSoundTheme } from '@/components/face/sound-themes'
import { MOOD_PRESETS } from '@/components/face/mood-presets'
import { useFaceAudio } from '@/components/face/use-face-audio'
import { schemeTokens } from '@/lib/scheme-tokens'
import { getPalette } from '@/lib/section-themes'
import Nav from '@/components/layout/Nav'
import Hero from './Hero'
import CodeBand from './CodeBand'
import MusicBand from './MusicBand'
import MazmaticsBand from './MazmaticsBand'
import DrawingBand from './DrawingBand'
import Footer from './Footer'
import DesignPanel from './DesignPanel'
import { useThemePicker } from './use-theme-picker'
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
  const themePicker = useThemePicker()
  const codeTheme = getPalette('code', themePicker.state.selected.code).vars
  const musicTheme = getPalette('music', themePicker.state.selected.music).vars
  const mazmaticsTheme = getPalette('mazmatics', themePicker.state.selected.mazmatics).vars
  const drawingTheme = getPalette('drawing', themePicker.state.selected.drawing).vars

  return (
    <div data-home-shell id="top" className={styles.shell} style={tokens}>
      <span
        id="face-announcer"
        aria-live="polite"
        aria-atomic="true"
        className="visually-hidden"
      />
      <Nav />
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
      <CodeBand theme={codeTheme} />
      <MusicBand theme={musicTheme} />
      <MazmaticsBand theme={mazmaticsTheme} />
      <DrawingBand theme={drawingTheme} />
      <Footer />
      <DesignPanel
        state={themePicker.state}
        onSelect={themePicker.select}
        onTogglePreferred={themePicker.togglePreferred}
        onReset={themePicker.reset}
      />
    </div>
  )
}
