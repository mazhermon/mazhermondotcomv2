import type { CSSProperties } from 'react'
import styles from './MoodLockup.module.css'
import type { Mood } from '@/lib/types'

interface MoodLockupProps {
  mood: Mood
}

const MOOD_FONT: Record<Mood, CSSProperties> = {
  happy: { fontFamily: 'var(--font-pacifico), cursive', fontStyle: 'normal' },
  sad: {
    fontFamily: 'var(--font-cormorant), serif',
    fontStyle: 'italic',
    fontWeight: 300,
    letterSpacing: '0.02em',
  },
  grumpy: { fontFamily: 'var(--font-frijole), system-ui', fontStyle: 'normal' },
  thinking: {
    fontFamily: 'var(--font-playfair), serif',
    fontStyle: 'italic',
    fontWeight: 700,
  },
}

export default function MoodLockup({ mood }: MoodLockupProps) {
  return (
    <div className={styles.lockup}>
      <span className={styles.quote} aria-hidden="true">
        “
      </span>
      <h1 className={styles.statement}>
        Hi, I&rsquo;m Maz. I make things on the web &mdash; code, music, drawings,
        and tools to help kids feel braver about maths.
      </h1>
      <p className={styles.attribution}>
        <span className={styles.dash} aria-hidden="true">— </span>
        <span className={styles.name}>Maz</span>
        <span className={styles.pre}>, currently </span>
        <span className={styles.word} style={MOOD_FONT[mood]} key={mood}>
          {mood}.
        </span>
      </p>
    </div>
  )
}
