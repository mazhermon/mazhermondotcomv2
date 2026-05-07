import type { CSSProperties } from 'react'
import styles from './MusicBand.module.css'

const COVERS = [
  { seed: 'maz-music-01', alt: 'Album cover placeholder one' },
  { seed: 'maz-music-02', alt: 'Album cover placeholder two' },
  { seed: 'maz-music-03', alt: 'Album cover placeholder three' },
]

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
      <div className={styles.inner}>
        <div className={styles.gallery} aria-hidden="true">
          <div className={`${styles.cover} ${styles.coverFeatured}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://picsum.photos/seed/${COVERS[0].seed}/600/600`}
              alt={COVERS[0].alt}
              loading="lazy"
            />
            <span className={styles.coverLabel}>featured / arc·lights</span>
          </div>
          <div className={`${styles.cover} ${styles.coverSmallA}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://picsum.photos/seed/${COVERS[1].seed}/400/400`}
              alt={COVERS[1].alt}
              loading="lazy"
            />
          </div>
          <div className={`${styles.cover} ${styles.coverSmallB}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://picsum.photos/seed/${COVERS[2].seed}/400/400`}
              alt={COVERS[2].alt}
              loading="lazy"
            />
          </div>
        </div>
        <div className={styles.text}>
          <span className={styles.index}>§ 02 — music</span>
          <h2 id="music-heading" className={styles.title}>
            Music
          </h2>
          <p className={styles.blurb}>
            Aliases I record under and the projects behind each name. Mostly slow,
            often loud — sometimes both at once.
          </p>
          <a className={styles.cta} href="/music">
            See all music <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
