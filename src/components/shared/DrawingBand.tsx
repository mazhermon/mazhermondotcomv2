import type { CSSProperties } from 'react'
import styles from './DrawingBand.module.css'

const TILES = [
  { seed: 'maz-draw-01', cls: 'tileLarge', size: '720x540' },
  { seed: 'maz-draw-02', cls: 'tileMedA',  size: '360x360' },
  { seed: 'maz-draw-03', cls: 'tileMedB',  size: '360x360' },
  { seed: 'maz-draw-04', cls: 'tileWide1', size: '540x270' },
  { seed: 'maz-draw-05', cls: 'tileWide2', size: '540x270' },
] as const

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
        <div className={styles.mosaic} aria-hidden="true">
          {TILES.map((tile) => (
            <div key={tile.seed} className={`${styles.tile} ${styles[tile.cls]}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://picsum.photos/seed/${tile.seed}/${tile.size.replace('x', '/')}`}
                alt=""
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
