import type { CSSProperties } from 'react'
import styles from './DrawingBand.module.css'

/* ── Folder-driven thumbnails ────────────────────────────────
   Drawings are read server-side (in the route's page.tsx) so
   parent client components don't drag node:fs into the bundle.
   We just receive a list and lay them out as loose sheets on
   the table to echo the main drawing page.                       */

/* Tile layout cycle. Drawings stream in and fill slots in this
 * order; if more are added later, the extras simply roll over
 * into the same shapes.                                          */
const LAYOUT = [
  { cls: 'tileLarge', rot: -2 },
  { cls: 'tileMedA', rot: 3 },
  { cls: 'tileMedB', rot: -3 },
  { cls: 'tileWide1', rot: 2 },
  { cls: 'tileWide2', rot: -1 },
] as const

interface DrawingBandProps {
  theme?: Record<string, string>
  /** Image paths from /public/img/drawing-table/*.
   *  First five are used; extras are ignored. */
  drawings?: string[]
}

export default function DrawingBand({
  theme,
  drawings = [],
}: DrawingBandProps) {
  const featured = drawings.slice(0, LAYOUT.length)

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
            Loose sheets.
          </h2>
          <p className={styles.blurb}>
            A slow, ongoing sketchbook. Pen and paper, mostly. Filed in
            chronological order &mdash; the early ones are not the good ones.
          </p>
          <a className={styles.cta} href="/drawing">
            See all drawings <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className={styles.mosaic} aria-hidden="true">
          {featured.map((src, i) => {
            const layout = LAYOUT[i % LAYOUT.length]
            return (
              <figure
                key={src}
                className={`${styles.tile} ${styles[layout.cls]}`}
                style={{ '--rot': `${layout.rot}deg` } as CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" />
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}
