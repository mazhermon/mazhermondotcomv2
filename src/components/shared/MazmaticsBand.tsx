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
          <p className={styles.tagline}>
            Liking maths is a{' '}
            <span className={styles.taglineEm}>superpower.</span>
          </p>
          <p className={styles.blurb}>
            Tools, games, and small things to help kids feel braver about maths.
            The bit of this site that&rsquo;s not really about <em>me</em>.
          </p>
          <a className={styles.cta} href="https://mazmatics.com">
            Visit Mazmatics <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className={styles.character} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/mazmatics/lindy.png"
            alt=""
            className={styles.characterImg}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>
  )
}
