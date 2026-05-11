'use client'

import { useRef, useState } from 'react'
import type { Mood } from '@/lib/types'
import MazFace from '@/components/face/MazFace'
import FaceParticles2D from '@/components/face-experiments/FaceParticles2D'
import FaceParticles3D from '@/components/face-experiments/FaceParticles3D'
import MoodLockup from './MoodLockup'
import MoodControls from './MoodControls'
import FaceViewSwitcher, {
  FaceVibeSwitcher,
  type FaceView,
  type FaceVibe,
} from './FaceViewSwitcher'
import styles from './Hero.module.css'

interface HeroProps {
  mood: Mood
  colourIndex: number
  flipKey: number
  onMoodChange: (m: Mood) => void
  onSchemeChange: (i: number) => void
  onMoodPresetSelect: (m: Mood) => void
  playNote: (i: number) => void
}

export default function Hero({
  mood,
  colourIndex,
  flipKey,
  onMoodChange,
  onSchemeChange,
  onMoodPresetSelect,
  playNote,
}: HeroProps) {
  const heroRef = useRef<HTMLElement>(null)
  const [view, setView] = useState<FaceView>('sketch')
  const [vibe, setVibe] = useState<FaceVibe>('calm')

  return (
    <section ref={heroRef} className={styles.hero}>
      <div className={styles.faceColumn}>
        <div className={styles.faceFrame}>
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
            <FaceParticles2D count={4000} vibe={vibe} />
          )}
          {view === 'particles3d' && (
            <FaceParticles3D count={4000} vibe={vibe} />
          )}
        </div>
        <div className={styles.viewSwitcher}>
          <FaceViewSwitcher view={view} onChange={setView} />
        </div>
      </div>
      <div className={styles.textColumn}>
        <MoodLockup
          mood={mood}
          playNote={playNote}
          controls={
            view === 'sketch' ? (
              <MoodControls
                mood={mood}
                onMoodPresetSelect={onMoodPresetSelect}
              />
            ) : (
              <FaceVibeSwitcher vibe={vibe} onChange={setVibe} />
            )
          }
        />
      </div>
    </section>
  )
}
