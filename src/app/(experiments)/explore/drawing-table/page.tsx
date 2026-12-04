import fs from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import ScrollGallery from './ScrollGallery'
import AnimationControls from './AnimationControls'
import styles from './page.module.css'

export const metadata = {
  title: 'Drawing table — explore',
  description:
    'Sheets of paper scattered on a table — an experimental layout for the drawings index.',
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
      caption: file.replace(IMG_EXT, '').replace(/[-_]+/g, ' ').trim(),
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

interface CompSlot {
  gridColumn: string
  gridRow: string
  rotate: number
  /** Off-page bleed offset, in px (negative = left, positive = right). */
  nudgeX?: number
  /** Force a paper size class (otherwise the drawing's own bucket wins). */
  size: Size
  /** Direction to slide in from. */
  animation: Anim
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
      {
        gridColumn: '1 / span 6',
        gridRow: '1',
        rotate: -3,
        size: 'lg',
        animation: 'left',
      },
    ],
  },
  // 2 — Asymmetric pair. Big left, mid bottom-right.
  {
    name: 'pairAsym',
    rows: 2,
    slots: [
      {
        gridColumn: '1 / span 5',
        gridRow: '1',
        rotate: -2,
        size: 'lg',
        animation: 'left',
      },
      {
        gridColumn: '8 / span 4',
        gridRow: '2',
        rotate: 4,
        size: 'md',
        animation: 'right',
      },
    ],
  },
  // 3 — Tiny pair, far edges. Two small studies at the sides with empty middle.
  {
    name: 'tinyPair',
    rows: 1,
    slots: [
      {
        gridColumn: '1 / span 3',
        gridRow: '1',
        rotate: -5,
        size: 'sm',
        animation: 'left',
      },
      {
        gridColumn: '10 / span 3',
        gridRow: '1',
        rotate: 5,
        size: 'sm',
        animation: 'right',
      },
    ],
  },
  // 4 — Centerpiece. One large dead-center, generous whitespace.
  {
    name: 'centerpiece',
    rows: 1,
    slots: [
      {
        gridColumn: '4 / span 6',
        gridRow: '1',
        rotate: 1,
        size: 'lg',
        animation: 'rise',
      },
    ],
  },
  // 5 — Diagonal cascade. Three sheets stepping across.
  {
    name: 'diagonalCascade',
    rows: 3,
    slots: [
      {
        gridColumn: '1 / span 4',
        gridRow: '1',
        rotate: -4,
        size: 'md',
        animation: 'left',
      },
      {
        gridColumn: '5 / span 4',
        gridRow: '2',
        rotate: 2,
        size: 'sm',
        animation: 'rise',
      },
      {
        gridColumn: '9 / span 4',
        gridRow: '3',
        rotate: -2,
        size: 'md',
        animation: 'right',
      },
    ],
  },
  // 6 — Right edge bleed. A big sheet that runs off the right side.
  {
    name: 'edgeRight',
    rows: 1,
    slots: [
      {
        gridColumn: '7 / span 6',
        gridRow: '1',
        rotate: 4,
        nudgeX: 80,
        size: 'lg',
        animation: 'right',
      },
    ],
  },
  // 7 — Side pair right. Medium + small stacked on the right.
  {
    name: 'sidePairRight',
    rows: 2,
    slots: [
      {
        gridColumn: '8 / span 5',
        gridRow: '1',
        rotate: 3,
        size: 'md',
        animation: 'right',
      },
      {
        gridColumn: '9 / span 3',
        gridRow: '2',
        rotate: -3,
        size: 'sm',
        animation: 'right',
      },
    ],
  },
  // 8 — Lone left. A single small piece floating far left with vast emptiness.
  {
    name: 'loneLeft',
    rows: 1,
    slots: [
      {
        gridColumn: '1 / span 3',
        gridRow: '1',
        rotate: -4,
        size: 'sm',
        animation: 'left',
      },
    ],
  },
  // 9 — Asymmetric pair (mirror). Big right, mid bottom-left.
  {
    name: 'pairAsymR',
    rows: 2,
    slots: [
      {
        gridColumn: '8 / span 5',
        gridRow: '1',
        rotate: 3,
        size: 'lg',
        animation: 'right',
      },
      {
        gridColumn: '1 / span 4',
        gridRow: '2',
        rotate: -4,
        size: 'md',
        animation: 'left',
      },
    ],
  },
]

/* ── Page assembly ─────────────────────────────────────────────
   Walks the pool. Each composition takes the next N drawings.
   A decoration interlude sits between every other composition
   (alternating sides), so flowers and coffee never share a row. */

interface PlacedDrawing {
  drawing: Drawing
  globalIndex: number
}

type PageBlock =
  | {
      kind: 'comp'
      template: CompTemplate
      items: PlacedDrawing[]
      idx: number
    }
  | { kind: 'interlude'; decor: DecorType; side: 'left' | 'right' }

/* Which drawings get an entry animation. Picked from a non-obvious
 * cadence so it feels random rather than "every 4th". 5 in 24 ≈ 20%. */
const ANIM_INDICES = new Set([1, 5, 10, 14, 19, 22])
function shouldAnimate(globalIndex: number): boolean {
  return ANIM_INDICES.has(globalIndex % 24)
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

    // Interlude after every 2 compositions, alternating sides so we
    // never see two decorations adjacent or in the same horizontal row.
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
}: {
  drawing: Drawing
  slot: CompSlot
  stagger: number
  animate: boolean
}) {
  return (
    <figure
      className={`${styles.paper} ${styles[`paper-${slot.size}`]}`}
      data-anim={animate ? slot.animation : undefined}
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
      <div className={styles.paperInner}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={drawing.src}
          alt={drawing.caption}
          className={styles.paperImg}
          loading="lazy"
          decoding="async"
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

/* ── Page ───────────────────────────────────────────────────── */

export default function DrawingTablePage() {
  const pool: Drawing[] = [
    ...readBucket('large', 'lg'),
    ...readBucket('medium', 'md'),
    ...readBucket('small', 'sm'),
  ]

  const blocks = buildPage(pool)

  return (
    <main className={styles.table}>
      <div className={styles.windowLight} aria-hidden="true" />
      <div className={styles.windowSill} aria-hidden="true" />

      <header className={styles.intro}>
        <p className={styles.eyebrow}>experimental · drawing index</p>
        <h1 className={styles.title}>Loose sheets.</h1>
        <p className={styles.lede}>
          A table-top view of the sketchbook. Drop new drawings into{' '}
          <code>/public/img/drawing-table/&#123;large,medium,small&#125;/</code>{' '}
          and they&rsquo;ll appear here.
        </p>
        <p className={styles.navHint}>
          <Link href="/drawing">↩ back to the proper drawing page</Link>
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

      <AnimationControls />
    </main>
  )
}
