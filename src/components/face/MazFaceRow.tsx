'use client'

import { useRef, useState } from 'react'
import type { Mood } from '@/lib/types'
import { COLOUR_SCHEMES } from './colour-schemes'
import MazFace from './MazFace'
import EmotionSelector from './EmotionSelector'
import styles from './MazFaceRow.module.css'

export default function MazFaceRow() {
  const heroRef = useRef<HTMLElement>(null)
  const [mood, setMood] = useState<Mood>('happy')
  const [schemeIndex, setSchemeIndex] = useState(0)

  return (
    <section ref={heroRef} className={styles.row}>
      <div className={styles.faceWrapper}>
        <MazFace
          heroRef={heroRef}
          mood={mood}
          schemeIndex={schemeIndex}
          onMoodChange={setMood}
          onSchemeChange={setSchemeIndex}
        />
      </div>
      <div className={styles.selectorWrapper}>
        <EmotionSelector
          mood={mood}
          schemeIndex={schemeIndex}
          onSelect={(i) => {
            if (i !== schemeIndex) setSchemeIndex(i)
          }}
          onMoodChange={setMood}
        />
      </div>
    </section>
  )
}
