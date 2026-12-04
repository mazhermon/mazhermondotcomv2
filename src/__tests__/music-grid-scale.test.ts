import { describe, expect, it } from 'vitest'
import { buildGrid, pentatonicStep } from '@/components/home/use-synth'

// A minor pentatonic pitch classes: A C D E G
const A_MINOR_PENT = new Set([9, 0, 2, 4, 7])

describe('buildGrid', () => {
  const grid = buildGrid({ rootMidi: 57, rows: 8, cols: 8 })

  it('gives every row a single pitch (rows are notes, columns are steps)', () => {
    for (const row of grid) {
      expect(new Set(row.map((c) => c.midi)).size).toBe(1)
    }
  })

  it('keeps every note in one scale, so any combination is consonant', () => {
    for (const row of grid) {
      for (const cell of row)
        expect(A_MINOR_PENT.has(cell.midi % 12)).toBe(true)
    }
  })

  it('runs from A3 at the bottom up to D5 at the top', () => {
    expect(grid[7][0].name).toBe('A3')
    expect(grid[0][0].name).toBe('D5')
    const pitches = grid.map((row) => row[0].midi)
    expect([...pitches].sort((a, b) => b - a)).toEqual(pitches)
  })
})

describe('pentatonicStep', () => {
  it('wraps into the next octave after five degrees', () => {
    expect(pentatonicStep(57, 0)).toBe(57)
    expect(pentatonicStep(57, 5)).toBe(69)
  })
})
