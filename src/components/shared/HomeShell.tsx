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

interface HomeShellProps {
  /** Drawing thumbnail paths read server-side from /public/img/drawing-table/* */
  drawings?: string[]
}

export default function HomeShell({ drawings = [] }: HomeShellProps = {}) {
  const [mood, setMood] = useState<Mood>('happy')
  const [colourIndex, setColourIndex] = useState(0)
  const [soundIndex, setSoundIndex] = useState(0)
  const [flipKey, setFlipKey] = useState(0)
  const [view, setView] = useState<'sketch' | 'particles2d' | 'particles3d'>(
    'sketch',
  )
  // Dust settings live up here so they persist when the user flips between
  // 2D and 3D variants. Two independent sets so each mode keeps its own feel.
  const [dust2D, setDust2D] = useState({ count: 12000, radius: 0.75 })
  const [dust3D, setDust3D] = useState({ count: 9000, radius: 0.011 })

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
      // Mood pills always pop us back to the sketch face. Particle
      // moods (dotty, spacey) are the only way into dust mode.
      setView('sketch')
      announce(`Expression changed to ${nextMood}`)
    },
    [announce],
  )

  const handleViewChange = useCallback(
    (next: 'sketch' | 'particles2d' | 'particles3d') => {
      setView(next)
      const label =
        next === 'sketch' ? 'sketch face' : next === 'particles2d' ? 'dotty face' : 'spacey face'
      announce(`Face switched to ${label}`)
    },
    [announce],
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
  // Music / Mazmatics / Drawing have committed designs — picker palettes from
  // the exploration phase don't suit them, so we no longer let the picker
  // override their CSS variables. Re-enable here once we wire matching dark
  // palettes for those sections.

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
        view={view}
        dust2D={dust2D}
        dust3D={dust3D}
        onMoodChange={setMood}
        onSchemeChange={handleSchemeChange}
        onMoodPresetSelect={handleMoodPresetSelect}
        onViewChange={handleViewChange}
        onDust2DChange={setDust2D}
        onDust3DChange={setDust3D}
        playNote={playNote}
      />
      <CodeBand theme={codeTheme} />
      <MusicBand />
      <MazmaticsBand />
      <DrawingBand drawings={drawings} />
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
