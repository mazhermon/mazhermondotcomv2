import type { CSSProperties } from 'react'
import styles from './DrawingBand.module.css'

const DRAWINGS = [
  { seed: 'maz-draw-01', alt: 'Drawing placeholder one' },
  { seed: 'maz-draw-02', alt: 'Drawing placeholder two' },
  { seed: 'maz-draw-03', alt: 'Drawing placeholder three' },
]

interface DrawingBandProps {
  theme?: Record<string, string>
}

export default function DrawingBand({ theme }: DrawingBandProps) {
  return (
    <section
      className={styles.band}
      style={theme as CSSProperties | undefined}
      aria-labelledby="drawing-heading"
    >
      <div className={styles.inner}>
        <div className={styles.text}>
          <span className={styles.index}>§ 04 — drawing</span>
          <h2 id="drawing-heading" className={styles.title}>
            Drawing
          </h2>
          <p className={styles.blurb}>
            A slow, ongoing sketchbook. Pen and paper, mostly. Filed in chronological
            order &mdash; the early ones are not the good ones.
          </p>
          <a className={styles.cta} href="/drawing">
            See all drawings <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className={styles.gallery} aria-hidden="true">
          <div className={`${styles.frame} ${styles.frameLarge}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://picsum.photos/seed/${DRAWINGS[0].seed}/600/780`}
              alt={DRAWINGS[0].alt}
              loading="lazy"
            />
          </div>
          <div className={`${styles.frame} ${styles.frameSmallA}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://picsum.photos/seed/${DRAWINGS[1].seed}/400/400`}
              alt={DRAWINGS[1].alt}
              loading="lazy"
            />
          </div>
          <div className={`${styles.frame} ${styles.frameSmallB}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://picsum.photos/seed/${DRAWINGS[2].seed}/400/400`}
              alt={DRAWINGS[2].alt}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
