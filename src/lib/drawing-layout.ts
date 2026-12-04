/* Layout for the /drawing page: which composition each drawing lands in,
 * where the decoration interludes go, and the per-drawing flourishes.
 * Pure functions, kept out of page.tsx so they can be unit tested. */

export type Size = 'lg' | 'md' | 'sm'
export type Drawing = { src: string; size: Size; caption: string; alt: string }

export type DecorType = 'vase' | 'coffee' | 'cookie' | 'art-supplies'

export const DECOR_CYCLE: DecorType[] = [
  'vase',
  'coffee',
  'art-supplies',
  'cookie',
]

/* ── Composition templates ─────────────────────────────────────
   Each composition is a self-contained Swiss-poster slab: a 12-col
   grid with bespoke slot positions. Drawings fill the slots
   sequentially. The cycle below loops as more drawings arrive. */

export type Anim = 'left' | 'right' | 'rise'
export type Surface = 'pad'

export interface CompSlot {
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

export interface CompTemplate {
  name: string
  rows: number
  slots: CompSlot[]
}

export const COMP_TEMPLATES: CompTemplate[] = [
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
  // 2 — Asymmetric pair. Big left (on a drawing pad), mid bottom-right.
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
        surface: 'pad',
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
  // 3 — Tiny pair, far edges. Two small studies at the sides.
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
  // 4 — Centerpiece, one big sheet dead-centre.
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
  // 7 — Side pair right. Medium on a pad + small stacked on the right.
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
        surface: 'pad',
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
  // 8 — Lone left. A single small piece floating far left.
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

export interface PlacedDrawing {
  drawing: Drawing
  globalIndex: number
}

export type PageBlock =
  | {
      kind: 'comp'
      template: CompTemplate
      items: PlacedDrawing[]
      idx: number
    }
  | { kind: 'interlude'; decor: DecorType; side: 'left' | 'right' }

/* Which drawings get an entry animation. Picked from a non-obvious
 * cadence so it feels random rather than "every 4th". ~20%. */
export const ANIM_INDICES = new Set([1, 5, 10, 14, 19, 22])
export function shouldAnimate(globalIndex: number): boolean {
  return ANIM_INDICES.has(globalIndex % 24)
}

/* How many fanned under-sheets sit beneath this drawing.
 * Most drawings get a single under-sheet for a hand-stacked feel;
 * a few get three for a thicker pile and a few are bare. */
export function extraSheetsFor(globalIndex: number): 0 | 1 | 3 {
  if (globalIndex % 7 === 0) return 0
  if (globalIndex % 5 === 0) return 3
  return 1
}

export function buildPage(pool: Drawing[]): PageBlock[] {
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
