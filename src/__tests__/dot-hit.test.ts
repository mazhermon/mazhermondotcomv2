import { describe, expect, it } from 'vitest'
import { hitRadius, nearestWithin, piecesForBreak } from '@/lib/dot-hit'

describe('nearestWithin', () => {
  const dots = [
    { x: 100, y: 100 },
    { x: 130, y: 100 },
    { x: 400, y: 400 },
  ]

  it('picks the nearest dot to a near miss', () => {
    expect(nearestWithin(dots, 125, 110, 40)).toBe(1)
  })

  it('ignores clicks too far from any dot', () => {
    expect(nearestWithin(dots, 250, 250, 40)).toBe(-1)
  })

  it('handles no dots', () => {
    expect(nearestWithin([], 0, 0, 40)).toBe(-1)
  })
})

describe('hitRadius', () => {
  it('is forgiving on small canvases and grows on big ones', () => {
    expect(hitRadius(300)).toBe(40)
    expect(hitRadius(1400)).toBe(70)
  })
})

describe('piecesForBreak', () => {
  it('usually splits into 2 or 3', () => {
    expect(piecesForBreak(() => 0.5)).toBe(3)
    expect(piecesForBreak(() => 0.3)).toBe(2)
  })

  it('sometimes bursts into 6 to 8', () => {
    const seq = [0.1, 0.99]
    expect(piecesForBreak(() => seq.shift()!)).toBe(8)
    expect(piecesForBreak(() => 0.1)).toBe(6)
  })
})
