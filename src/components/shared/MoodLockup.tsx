import styles from './MoodLockup.module.css'
import type { Mood } from '@/lib/types'

interface MoodLockupProps {
  mood: Mood
}

export default function MoodLockup({ mood }: MoodLockupProps) {
  return (
    <div className={styles.lockup} aria-hidden="false">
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
