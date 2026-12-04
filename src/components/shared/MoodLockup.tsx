'use client'

import styles from './MoodLockup.module.css'

interface MoodLockupProps {
  /** When true, hides the longer body line — used on small screens where
   *  the greeting carries the hero and the body sits below the fold. */
  hideBody?: boolean
}

export default function MoodLockup({ hideBody = false }: MoodLockupProps) {
  return (
    <div className={styles.lockup}>
      <span className={styles.quote} aria-hidden="true">
        “
      </span>
      <h1 className={styles.statement}>
        <span className={styles.greeting}>Hi, I&rsquo;m Maz.</span>
        {!hideBody && (
          <span className={styles.body}>
            {' '}
            I make things on the web &mdash; code, music, drawings, and tools to
            help kids feel braver about maths.
          </span>
        )}
      </h1>
    </div>
  )
}
