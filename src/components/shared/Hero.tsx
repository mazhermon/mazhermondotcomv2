'use client'

import { useRef } from 'react'
import type { Mood } from '@/lib/types'
import MazFace from '@/components/face/MazFace'
import FaceParticles2D from '@/components/face-experiments/FaceParticles2D'
import FaceParticles3D from '@/components/face-experiments/FaceParticles3D'
import MoodLockup from './MoodLockup'
import MoodWord from './MoodWord'
import MoodControls, { type FaceView } from './MoodControls'
import DustControls, { type DustSettings } from './DustControls'
import styles from './Hero.module.css'

interface HeroProps {
  mood: Mood
  colourIndex: number
  flipKey: number
  view: FaceView
  dust2D: DustSettings
  dust3D: DustSettings
  onMoodChange: (m: Mood) => void
  onSchemeChange: (i: number) => void
  onMoodPresetSelect: (m: Mood) => void
  onViewChange: (v: FaceView) => void
  onDust2DChange: (next: DustSettings) => void
  onDust3DChange: (next: DustSettings) => void
  playNote: (i: number) => void
}

export default function Hero({
  mood,
  colourIndex,
  flipKey,
  view,
  dust2D,
  dust3D,
  onMoodChange,
  onSchemeChange,
  onMoodPresetSelect,
  onViewChange,
  onDust2DChange,
  onDust3DChange,
  playNote,
}: HeroProps) {
  const heroRef = useRef<HTMLElement>(null)

  const displayWord =
    view === 'particles2d'
      ? 'dotty'
      : view === 'particles3d'
        ? 'spacey'
        : undefined

  return (
    <section ref={heroRef} className={styles.hero}>
      <div className={styles.face}>
        <div className={styles.faceFrame} key={view} data-view={view}>
          {view === 'sketch' && (
            <MazFace
              heroRef={heroRef}
              mood={mood}
              colourIndex={colourIndex}
              flipKey={flipKey}
              onMoodChange={onMoodChange}
              onSchemeChange={onSchemeChange}
              playNote={playNote}
            />
          )}
          {view === 'particles2d' && (
            <FaceParticles2D count={dust2D.count} radius={dust2D.radius} />
          )}
          {view === 'particles3d' && (
            <FaceParticles3D count={dust3D.count} radius={dust3D.radius} />
          )}
        </div>
      </div>

      <div className={styles.pills}>
        <MoodControls
          mood={mood}
          view={view}
          onMoodPresetSelect={onMoodPresetSelect}
          onViewChange={onViewChange}
        />
      </div>

      <div className={styles.lockup}>
        <MoodLockup />
      </div>

      <div className={styles.word}>
        <MoodWord mood={mood} displayWord={displayWord} playNote={playNote} />
      </div>

      {(view === 'particles2d' || view === 'particles3d') && (
        <div className={styles.dust}>
          {view === 'particles2d' && (
            <DustControls
              threeD={false}
              value={dust2D}
              onChange={onDust2DChange}
            />
          )}
          {view === 'particles3d' && (
            <DustControls threeD={true} value={dust3D} onChange={onDust3DChange} />
          )}
        </div>
      )}
    </section>
  )
}
