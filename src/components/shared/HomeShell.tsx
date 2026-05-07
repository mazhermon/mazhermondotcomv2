'use client'

import { useState, useCallback, type CSSProperties } from 'react'
import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from '@/components/face/colour-schemes'
import { getSoundTheme } from '@/components/face/sound-themes'
import { MOOD_PRESETS } from '@/components/face/mood-presets'
import { useFaceAudio } from '@/components/face/use-face-audio'
import { schemeTokens } from '@/lib/scheme-tokens'
import Nav from '@/components/layout/Nav'
import Hero from './Hero'
import CategorySection from './CategorySection'
import CodePreview from './CodePreview'
import MusicPreview from './MusicPreview'
import MazmaticsPreview from './MazmaticsPreview'
import DrawingPreview from './DrawingPreview'
import Footer from './Footer'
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
      <CategorySection
        index="§ 01"
        title="Code"
        blurb="Front-end experiments, shipped tools, and conference talks."
        ctaHref="/code"
        ctaLabel="See all code"
        tone="warm"
      >
        <CodePreview />
      </CategorySection>
      <CategorySection
        index="§ 02"
        title="Music"
        blurb="Aliases I record under and the projects behind each name."
        ctaHref="/music"
        ctaLabel="See all music"
        tone="cool"
      >
        <MusicPreview />
      </CategorySection>
      <CategorySection
        index="§ 03"
        title="Mazmatics"
        blurb="Tools and small things that help kids feel braver about maths."
        ctaHref="/mazmatics"
        ctaLabel="Visit Mazmatics"
        tone="warm"
      >
        <MazmaticsPreview />
      </CategorySection>
      <CategorySection
        index="§ 04"
        title="Drawing"
        blurb="A slow, ongoing sketchbook of pen-and-paper drawings."
        ctaHref="/drawing"
        ctaLabel="See all drawings"
        tone="cool"
      >
        <DrawingPreview />
      </CategorySection>
      <Footer />
    </div>
  )
}
