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
      <div className={styles.shapes} aria-hidden="true">
        {/* big background numerals + math symbols, decorative */}
        <span className={styles.symbol} style={{ top: '12%', left: '8%' }}>π</span>
        <span className={styles.symbol} style={{ top: '70%', left: '14%' }}>7</span>
        <span className={styles.symbol} style={{ top: '20%', right: '10%' }}>÷</span>
        <span className={styles.symbol} style={{ top: '78%', right: '6%' }}>3</span>
        <span className={styles.symbol} style={{ top: '48%', left: '4%' }}>∞</span>
        <span className={styles.symbol} style={{ top: '8%', left: '46%' }}>√</span>
      </div>

      <div className={styles.card}>
        <span className={styles.index}>§ 03 — mazmatics</span>
        <h2 id="mazmatics-heading" className={styles.title}>
          Mazmatics
        </h2>
        <p className={styles.blurb}>
          Tools, games, and small things to help kids feel braver about maths. The bit of
          this site that&rsquo;s not really about <em>me</em>.
        </p>
        <a className={styles.cta} href="https://mazmatics.com">
          Visit Mazmatics <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  )
}
