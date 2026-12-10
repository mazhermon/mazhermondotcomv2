import fs from 'node:fs'
import path from 'node:path'
import Image from 'next/image'
import Link from 'next/link'
import SiteNav from '@/components/layout/SiteNav'
import ScrollGallery from './ScrollGallery'
import { drawingText } from '@/lib/drawing-text'
import {
  buildPage,
  extraSheetsFor,
  shouldAnimate,
  type CompSlot,
  type DecorType,
  type Drawing,
  type Size,
} from '@/lib/drawing-layout'
import AnimationControls from './AnimationControls'
import styles from './DrawingPage.module.css'

export const metadata = {
  title: 'Drawing: sketches & imaginary characters',
  description:
    'Sketches by Maz Hermon: fantasy characters and imaginary creatures in pen and ink, drawn for fun. The doodles that started Mazmatics.',
  alternates: { canonical: '/drawing' },
}

/* ── Folder-driven gallery ───────────────────────────────────────
   Drop drawing files (svg / png / jpg / webp) into one of:
     /public/img/drawing-table/large/   ← biggest, featured
     /public/img/drawing-table/medium/  ← standard
     /public/img/drawing-table/small/   ← inset / detail
   They're picked up at build time and scattered through the
   composition cycle below. */

/* next/image `sizes` per slot so the optimizer serves a right-sized variant
 * instead of the full 2400px source (the slots top out at ~464/275/155px on
 * desktop, 74vw on mobile). */
const IMG_SIZES: Record<Size, string> = {
  lg: '(max-width: 720px) 74vw, 464px',
  md: '(max-width: 720px) 74vw, 275px',
  sm: '(max-width: 720px) 74vw, 155px',
}

const IMG_EXT = /\.(png|jpe?g|webp|svg)$/i

function readBucket(folder: string, size: Size): Drawing[] {
  const dir = path.join(process.cwd(), 'public', 'img', 'drawing-table', folder)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => !f.startsWith('.') && IMG_EXT.test(f))
    .sort()
    .map((file) => ({
      src: `/img/drawing-table/${folder}/${file}`,
      size,
      ...drawingText(file),
    }))
}

/* ── Decoration cut-outs (photo placeholders) ───────────────── */

/* Hidden for now: the vase, coffee, cookie and pens look unresolved next to
 * the drawings. Flip this to bring them back between compositions. */
const SHOW_DECOR = false

const DECOR_SRC: Record<DecorType, string> = {
  vase: '/img/drawing-table/vase-flowers.svg',
  coffee: '/img/drawing-table/coffee-cup.svg',
  cookie: '/img/drawing-table/cookie.svg',
  'art-supplies': '/img/drawing-table/art-supplies.svg',
}

/* ── Components ─────────────────────────────────────────────── */

function Paper({
  drawing,
  slot,
  stagger,
  animate,
  extraSheets,
  eager = false,
}: {
  drawing: Drawing
  slot: CompSlot
  stagger: number
  animate: boolean
  extraSheets: 0 | 1 | 3
  /** The first sheet is the LCP element: load it eagerly at high priority. */
  eager?: boolean
}) {
  const isPad = slot.surface === 'pad'
  /* Pads never slide in — they're too heavy for that read — and they
   * have their own stacked-pad layers instead of fanned under-sheets. */
  const sheetCount = isPad ? 0 : extraSheets
  const surfaceClass = isPad ? styles.surfacePad : ''
  const animAttr = isPad ? undefined : animate ? slot.animation : undefined

  return (
    <figure
      className={`${styles.paper} ${styles[`paper-${slot.size}`]} ${surfaceClass}`}
      data-anim={animAttr}
      style={
        {
          gridColumn: slot.gridColumn,
          gridRow: slot.gridRow,
          '--rot': `${slot.rotate}deg`,
          '--nudge-x': `${slot.nudgeX ?? 0}px`,
          '--delay': `${stagger * 0.16}s`,
        } as React.CSSProperties
      }
    >
      {isPad && (
        <>
          <span className={styles.padBlack} aria-hidden="true" />
          <span className={styles.padCream} aria-hidden="true">
            <span className={styles.padRings} aria-hidden="true" />
          </span>
        </>
      )}

      {!isPad &&
        sheetCount > 0 &&
        Array.from({ length: sheetCount }).map((_, i) => (
          <span
            key={i}
            className={styles.underSheet}
            data-sheet-index={i}
            aria-hidden="true"
          />
        ))}

      <div className={styles.paperInner}>
        <Image
          src={drawing.src}
          alt={drawing.alt}
          className={styles.paperImg}
          fill
          sizes={IMG_SIZES[slot.size]}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
        />
      </div>
      {drawing.caption && (
        <figcaption className={styles.caption}>{drawing.caption}</figcaption>
      )}
    </figure>
  )
}

function Interlude({
  decor,
  side,
}: {
  decor: DecorType
  side: 'left' | 'right'
}) {
  return (
    <div
      className={`${styles.interlude} ${styles[`interlude-${side}`]}`}
      data-animate
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={DECOR_SRC[decor]}
        alt=""
        className={styles.interludeImg}
        loading="lazy"
        decoding="async"
      />
    </div>
  )
}

export default function DrawingPage() {
  const pool: Drawing[] = [
    ...readBucket('large', 'lg'),
    ...readBucket('medium', 'md'),
    ...readBucket('small', 'sm'),
  ]

  const blocks = buildPage(pool)

  return (
    <div className={styles.shell}>
      <SiteNav />
      <main id="main" className={styles.main}>
        <div className={styles.tableSurface}>
          <div className={styles.windowLight} aria-hidden="true" />
          <div className={styles.windowSill} aria-hidden="true" />

          <header className={styles.intro}>
            <div className={styles.plateRow}>
              <p className={styles.plate}>§ 04 — drawing</p>
              <span className={styles.accentDot} aria-hidden="true" />
            </div>
            <h1 className={styles.title}>Loose sheets.</h1>
            <p className={styles.lede}>
              I&apos;ve drawn since I was a kid. Very young me wanted to be a
              Disney animator. Drawing led to some animation work, which led to
              an interactive design diploma, which led to the web. These days it
              comes in phases: fantasy characters, odd creatures, whatever my
              imagination turns up. My kids are excellent drawers too, so the
              bar at home is high.
            </p>
          </header>

          {blocks.length === 0 && (
            <section className={styles.empty}>
              <p>
                No drawings yet — drop image files into one of the size folders
                under <code>public/img/drawing-table/</code> to start the
                gallery.
              </p>
            </section>
          )}

          <ScrollGallery>
            {blocks.map((block, i) => {
              if (block.kind === 'interlude') {
                if (!SHOW_DECOR) return null
                return (
                  <Interlude
                    key={`int-${i}`}
                    decor={block.decor}
                    side={block.side}
                  />
                )
              }
              return (
                <section
                  key={`comp-${i}`}
                  className={styles.composition}
                  data-animate
                  data-comp={block.template.name}
                >
                  {block.template.slots.map((slot, slotIdx) => {
                    const placed = block.items[slotIdx]
                    if (!placed) return null
                    return (
                      <Paper
                        key={placed.drawing.src}
                        drawing={placed.drawing}
                        slot={slot}
                        stagger={slotIdx}
                        animate={shouldAnimate(placed.globalIndex)}
                        extraSheets={extraSheetsFor(placed.globalIndex)}
                        eager={placed.globalIndex === 0}
                      />
                    )
                  })}
                </section>
              )
            })}
          </ScrollGallery>

          <footer className={styles.outro}>
            <p>More sheets turn up whenever a drawing phase hits.</p>
          </footer>
        </div>
      </main>

      <nav aria-label="Back to the folio" className={styles.back}>
        <Link href="/" className={styles.backLink}>
          <span aria-hidden="true">&larr;</span> Back to the folio
        </Link>
      </nav>

      <footer className={styles.foot}>
        <p>MAZ HERMON</p>
        <p>WELLINGTON · 2026</p>
        <p className={styles.footFin}>· FIN ·</p>
      </footer>

      {/* Developer-only motion tuning panel — never shipped to the live
          site. CSS carries the chosen defaults as var() fallbacks, so the
          production gallery animates identically without it. */}
      {process.env.NODE_ENV !== 'production' && <AnimationControls />}
    </div>
  )
}
