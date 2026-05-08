import type { CSSProperties } from 'react'
import styles from './MazmaticsBand.module.css'

interface MazmaticsBandProps {
  theme?: Record<string, string>
}

export default function MazmaticsBand({ theme }: MazmaticsBandProps) {
  return (
    <section
      className={styles.band}
      style={theme as CSSProperties | undefined}
      aria-labelledby="mazmatics-heading"
    >
      <div className={styles.inner}>
        <div className={styles.text}>
          <span className={styles.index}>§ 03 — mazmatics</span>
          <h2 id="mazmatics-heading" className={styles.title}>
            Mazmatics
          </h2>
          <p className={styles.blurb}>
            Tools, games, and small things to help kids feel braver about maths. The bit
            of this site that&rsquo;s not really about <em>me</em>.
          </p>
          <a className={styles.cta} href="https://mazmatics.com">
            Visit Mazmatics <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className={styles.mark} aria-hidden="true">
          <span className={styles.markGlyph}>π</span>
        </div>
      </div>
    </section>
  )
}
