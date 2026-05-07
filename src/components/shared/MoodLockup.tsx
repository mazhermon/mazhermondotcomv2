import styles from './MoodLockup.module.css'
import type { Mood } from '@/lib/types'

interface MoodLockupProps {
  mood: Mood
  issue: string
  meta: string
}

export default function MoodLockup({ mood, issue, meta }: MoodLockupProps) {
  return (
    <div className={styles.lockup} aria-hidden="false">
      <span className={styles.issue}>{issue}</span>
      <span className={styles.meta}>{meta}</span>
      <div className={styles.preamble}>
        <span>SOMETIMES</span>
        <span>I AM</span>
      </div>
      <hr className={styles.rule} />
      <p className={styles.word} key={mood}>
        {mood}.
      </p>
    </div>
  )
}
