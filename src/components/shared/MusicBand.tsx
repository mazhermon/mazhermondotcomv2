import type { CSSProperties } from 'react'
import styles from './MusicBand.module.css'

const FEATURED_SEED = 'maz-music-feat-01'

interface MusicBandProps {
  theme?: Record<string, string>
}

export default function MusicBand({ theme }: MusicBandProps) {
  return (
    <section
      className={styles.band}
      style={theme as CSSProperties | undefined}
      aria-labelledby="music-heading"
    >
      <div className={styles.featured} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://picsum.photos/seed/${FEATURED_SEED}/1600/1000`}
          alt=""
          loading="lazy"
        />
      </div>
      <div className={styles.inner}>
        <span className={styles.eyebrow}>§ 02 — music</span>
        <h2 id="music-heading" className={styles.title}>
          Music<span className={styles.titleAlt}> in long form.</span>
        </h2>
        <div className={styles.bottom}>
          <p className={styles.blurb}>
            Aliases I record under and the projects behind each name. Mostly
            slow, often loud — sometimes both at once.
          </p>
          <dl className={styles.credits}>
            <dt>Now</dt>
            <dd>arc·lights — Slow Country</dd>
            <dt>Last</dt>
            <dd>witmer — A Year of Weeks</dd>
            <dt>Next</dt>
            <dd>untitled · 2026</dd>
          </dl>
          <a className={styles.cta} href="/music">
            See all music <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
