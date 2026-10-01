import fs from 'node:fs'
import path from 'node:path'
import Image from 'next/image'
import Link from 'next/link'
import SiteNav from '@/components/layout/SiteNav'
import ScrollGallery from './ScrollGallery'
import AnimationControls from './AnimationControls'
import styles from './DrawingPage.module.css'

export const metadata = {
  title: 'Drawing',
  description:
    'A slow, ongoing sketchbook. Loose sheets on a table — drop new drawings in and they appear.',
  alternates: { canonical: '/drawing' },
}

/* ── Folder-driven gallery ───────────────────────────────────────
   Drop drawing files (svg / png / jpg / webp) into one of:
     /public/img/drawing-table/large/   ← biggest, featured
     /public/img/drawing-table/medium/  ← standard
     /public/img/drawing-table/small/   ← inset / detail
   They're picked up at build time and scattered through the
   composition cycle below. */

type Size = 'lg' | 'md' | 'sm'
type Drawing = { src: string; size: Size; caption: string }

/* next/image `sizes` per slot so the optimizer serves a right-sized variant
 * instead of the full 2400px source (the slots top out at ~464/275/155px on
 * desktop, 74vw on mobile). */
const IMG_SIZES: Record<Size, string> = {
  lg: '(max-width: 720px) 74vw, 464px',
  md: '(max-width: 720px) 74vw, 275px',
  sm: '(max-width: 720px) 74vw, 155px',
}

const IMG_EXT = /\.(png|jpe?g|webp|svg)$/i

/* Most files are camera/export UUIDs (e.g. 10AAAD75-F196-4763-…); a
 * filename is only a real caption if it isn't just a machine name. We
 * treat UUIDs and bare camera-roll codes as untitled so they don't leak
 * into alt text or the visible figcaption as gibberish. */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const CAMERA_RE = /^(img|dsc|photo|screenshot|image)[-_ ]?\d+( \d+)?$/i  // incl. macOS dupes: 'IMG_0010 2'

function deriveCaption(file: string): string {
  const base = file.replace(IMG_EXT, '')
  if (UUID_RE.test(base) || CAMERA_RE.test(base)) return ''
  return base.replace(/[-_]+/g, ' ').trim()
}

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
      caption: deriveCaption(file),
    }))
}

/* ── Decoration cut-outs (photo placeholders) ───────────────── */

type DecorType = 'vase' | 'coffee' | 'cookie' | 'art-supplies'

const DECOR_SRC: Record<DecorType, string> = {
  vase: '/img/drawing-table/vase-flowers.svg',
  coffee: '/img/drawing-table/coffee-cup.svg',
  cookie: '/img/drawing-table/cookie.svg',
  'art-supplies': '/img/drawing-table/art-supplies.svg',
}

const DECOR_CYCLE: DecorType[] = ['vase', 'coffee', 'art-supplies', 'cookie']

/* ── Composition templates ─────────────────────────────────────
   Each composition is a self-contained Swiss-poster slab: a 12-col
   grid with bespoke slot positions. Drawings fill the slots
   sequentially. The cycle below loops as more drawings arrive. */

type Anim = 'left' | 'right' | 'rise'
type Surface = 'pad'

interface CompSlot {
  gridColumn: string
  gridRow: string
  rotate: number
  nudgeX?: number
  size: Size
  animation: Anim
  /** Force a heavy ring-bound drawing pad as the surface for this slot.
   *  Pads never animate in and override per-drawing stack sheets. */
  surface?: Surface
}

interface CompTemplate {
  name: string
  rows: number
  slots: CompSlot[]
}

const COMP_TEMPLATES: CompTemplate[] = [
  // 1 — Hero left. One monumental sheet anchored to the left margin.
  {
    name: 'heroLeft',
    rows: 1,
    slots: [
      { gridColumn: '1 / span 6', gridRow: '1', rotate: -3, size: 'lg', animation: 'left' },
    ],
  },
  // 2 — Asymmetric pair. Big left (on a drawing pad), mid bottom-right.
  {
    name: 'pairAsym',
    rows: 2,
    slots: [
      { gridColumn: '1 / span 5', gridRow: '1', rotate: -2, size: 'lg', animation: 'left', surface: 'pad' },
      { gridColumn: '8 / span 4', gridRow: '2', rotate: 4, size: 'md', animation: 'right' },
    ],
  },
  // 3 — Tiny pair, far edges. Two small studies at the sides.
  {
    name: 'tinyPair',
    rows: 1,
    slots: [
      { gridColumn: '1 / span 3', gridRow: '1', rotate: -5, size: 'sm', animation: 'left' },
      { gridColumn: '10 / span 3', gridRow: '1', rotate: 5, size: 'sm', animation: 'right' },
    ],
  },
  // 4 — Centerpiece, one big sheet dead-centre.
  {
    name: 'centerpiece',
    rows: 1,
    slots: [
      { gridColumn: '4 / span 6', gridRow: '1', rotate: 1, size: 'lg', animation: 'rise' },
    ],
  },
  // 5 — Diagonal cascade. Three sheets stepping across.
  {
    name: 'diagonalCascade',
    rows: 3,
    slots: [
      { gridColumn: '1 / span 4', gridRow: '1', rotate: -4, size: 'md', animation: 'left' },
      { gridColumn: '5 / span 4', gridRow: '2', rotate: 2, size: 'sm', animation: 'rise' },
      { gridColumn: '9 / span 4', gridRow: '3', rotate: -2, size: 'md', animation: 'right' },
    ],
  },
  // 6 — Right edge bleed. A big sheet that runs off the right side.
  {
    name: 'edgeRight',
    rows: 1,
    slots: [
      { gridColumn: '7 / span 6', gridRow: '1', rotate: 4, nudgeX: 80, size: 'lg', animation: 'right' },
    ],
  },
  // 7 — Side pair right. Medium on a pad + small stacked on the right.
  {
    name: 'sidePairRight',
    rows: 2,
    slots: [
      { gridColumn: '8 / span 5', gridRow: '1', rotate: 3, size: 'md', animation: 'right', surface: 'pad' },
      { gridColumn: '9 / span 3', gridRow: '2', rotate: -3, size: 'sm', animation: 'right' },
    ],
  },
  // 8 — Lone left. A single small piece floating far left.
  {
    name: 'loneLeft',
    rows: 1,
    slots: [
      { gridColumn: '1 / span 3', gridRow: '1', rotate: -4, size: 'sm', animation: 'left' },
    ],
  },
  // 9 — Asymmetric pair (mirror). Big right, mid bottom-left.
  {
    name: 'pairAsymR',
    rows: 2,
    slots: [
      { gridColumn: '8 / span 5', gridRow: '1', rotate: 3, size: 'lg', animation: 'right' },
      { gridColumn: '1 / span 4', gridRow: '2', rotate: -4, size: 'md', animation: 'left' },
    ],
  },
]

interface PlacedDrawing {
  drawing: Drawing
  globalIndex: number
}

type PageBlock =
  | { kind: 'comp'; template: CompTemplate; items: PlacedDrawing[]; idx: number }
  | { kind: 'interlude'; decor: DecorType; side: 'left' | 'right' }

/* Which drawings get an entry animation. Picked from a non-obvious
 * cadence so it feels random rather than "every 4th". ~20%. */
const ANIM_INDICES = new Set([1, 5, 10, 14, 19, 22])
function shouldAnimate(globalIndex: number): boolean {
  return ANIM_INDICES.has(globalIndex % 24)
}

/* How many fanned under-sheets sit beneath this drawing.
 * Most drawings get a single under-sheet for a hand-stacked feel;
 * a few get three for a thicker pile and a few are bare. */
function extraSheetsFor(globalIndex: number): 0 | 1 | 3 {
  if (globalIndex % 7 === 0) return 0
  if (globalIndex % 5 === 0) return 3
  return 1
}

function buildPage(pool: Drawing[]): PageBlock[] {
  const blocks: PageBlock[] = []
  let cursor = 0
  let compIdx = 0
  let decorIdx = 0

  while (cursor < pool.length) {
    const tpl = COMP_TEMPLATES[compIdx % COMP_TEMPLATES.length]
    const take = Math.min(tpl.slots.length, pool.length - cursor)
    if (take === 0) break
    const items: PlacedDrawing[] = []
    for (let s = 0; s < take; s++) {
      items.push({ drawing: pool[cursor + s], globalIndex: cursor + s })
    }
    blocks.push({ kind: 'comp', template: tpl, items, idx: compIdx })
    cursor += take
    compIdx++

    if (compIdx % 2 === 0 && cursor < pool.length) {
      blocks.push({
        kind: 'interlude',
        decor: DECOR_CYCLE[decorIdx % DECOR_CYCLE.length],
        side: decorIdx % 2 === 0 ? 'left' : 'right',
      })
      decorIdx++
    }
  }

  return blocks
}

/* ── Components ─────────────────────────────────────────────── */

function Paper({
  drawing,
  slot,
  stagger,
  animate,
  extraSheets,
}: {
  drawing: Drawing
  slot: CompSlot
  stagger: number
  animate: boolean
  extraSheets: 0 | 1 | 3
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
          alt={drawing.caption || 'Untitled drawing by Maz Hermon'}
          className={styles.paperImg}
          fill
          sizes={IMG_SIZES[slot.size]}
        />
      </div>
      {drawing.caption && (
        <figcaption className={styles.caption}>{drawing.caption}</figcaption>
      )}
    </figure>
  )
}

function Interlude({ decor, side }: { decor: DecorType; side: 'left' | 'right' }) {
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
            A slow, ongoing sketchbook. Pen and paper, mostly. Filed in
            chronological order — the early ones are not the good ones.
          </p>
        </header>

        {blocks.length === 0 && (
          <section className={styles.empty}>
            <p>
              No drawings yet — drop image files into one of the size folders
              under <code>public/img/drawing-table/</code> to start the gallery.
            </p>
          </section>
        )}

        <ScrollGallery>
          {blocks.map((block, i) => {
            if (block.kind === 'interlude') {
              return <Interlude key={`int-${i}`} decor={block.decor} side={block.side} />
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
                    />
                  )
                })}
              </section>
            )
          })}
        </ScrollGallery>

        <footer className={styles.outro}>
          <p>Drag and drop is on the wishlist. Coffee is decaf.</p>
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
        <p>AUCKLAND · 2026</p>
        <p className={styles.footFin}>· FIN ·</p>
      </footer>

      {/* Developer-only motion tuning panel — never shipped to the live
          site. CSS carries the chosen defaults as var() fallbacks, so the
          production gallery animates identically without it. */}
      {process.env.NODE_ENV !== 'production' && <AnimationControls />}
    </div>
  )
}
