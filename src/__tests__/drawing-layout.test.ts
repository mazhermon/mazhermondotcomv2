import { describe, expect, it } from 'vitest'
import {
  COMP_TEMPLATES,
  DECOR_CYCLE,
  buildPage,
  extraSheetsFor,
  shouldAnimate,
  type Drawing,
} from '@/lib/drawing-layout'

const drawings = (n: number): Drawing[] =>
  Array.from({ length: n }, (_, i) => ({
    src: `/d/${i}.webp`,
    size: 'md',
    caption: '',
    alt: `d${i}`,
  }))

const placed = (blocks: ReturnType<typeof buildPage>) =>
  blocks.flatMap((b) => (b.kind === 'comp' ? b.items : []))

describe('buildPage()', () => {
  it('returns nothing for an empty sketchbook', () => {
    expect(buildPage([])).toEqual([])
  })

  it.each([1, 2, 7, 16, 40])(
    'places all %i drawings exactly once, in order',
    (n) => {
      const items = placed(buildPage(drawings(n)))
      expect(items.map((p) => p.globalIndex)).toEqual([...Array(n).keys()])
      expect(items.map((p) => p.drawing.alt)).toEqual(
        drawings(n).map((d) => d.alt),
      )
    },
  )

  it('cycles through the composition templates in order', () => {
    const comps = buildPage(drawings(40)).filter((b) => b.kind === 'comp')
    comps.forEach((c, i) => {
      expect(c.template).toBe(COMP_TEMPLATES[i % COMP_TEMPLATES.length])
    })
  })

  it('never puts more drawings in a composition than it has slots', () => {
    for (const b of buildPage(drawings(40))) {
      if (b.kind === 'comp')
        expect(b.items.length).toBeLessThanOrEqual(b.template.slots.length)
    }
  })

  it('adds an interlude after every second composition, alternating sides', () => {
    const blocks = buildPage(drawings(40))
    const interludes = blocks.filter((b) => b.kind === 'interlude')
    expect(interludes.length).toBeGreaterThan(1)
    interludes.forEach((b, i) => {
      expect(b.decor).toBe(DECOR_CYCLE[i % DECOR_CYCLE.length])
      expect(b.side).toBe(i % 2 === 0 ? 'left' : 'right')
    })
    let compsSince = 0
    for (const b of blocks) {
      if (b.kind === 'comp') compsSince++
      else {
        expect(compsSince).toBe(2)
        compsSince = 0
      }
    }
  })

  it('never ends the page on an interlude', () => {
    for (const n of [3, 4, 5, 6, 16]) {
      expect(buildPage(drawings(n)).at(-1)?.kind).toBe('comp')
    }
  })
})

describe('per-drawing flourishes', () => {
  it('animates about a fifth of drawings, repeating every 24', () => {
    const animated = [...Array(24).keys()].filter(shouldAnimate)
    expect(animated).toEqual([1, 5, 10, 14, 19, 22])
    expect(shouldAnimate(25)).toBe(true)
  })

  it('gives most drawings one under-sheet, some three, some none', () => {
    expect(extraSheetsFor(0)).toBe(0)
    expect(extraSheetsFor(7)).toBe(0)
    expect(extraSheetsFor(5)).toBe(3)
    expect(extraSheetsFor(35)).toBe(0) // multiple of 7 wins over 5
    expect(extraSheetsFor(1)).toBe(1)
  })
})
