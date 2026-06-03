import { describe, it, expect } from 'vitest'
import {
  COLOUR_SCHEMES,
  getNextSchemeIndex,
} from '@/components/face/colour-schemes'

describe('COLOUR_SCHEMES', () => {
  it('contains exactly 11 schemes', () => {
    expect(COLOUR_SCHEMES).toHaveLength(11)
  })

  it('first scheme is "Coastal"', () => {
    expect(COLOUR_SCHEMES[0].name).toBe('Coastal')
  })

  it('every scheme has all required fields', () => {
    for (const scheme of COLOUR_SCHEMES) {
      expect(scheme.name).toBeTruthy()
      expect(scheme.skin).toMatch(/^#/)
      expect(scheme.shirt).toMatch(/^#/)
      expect(scheme.shadow).toHaveLength(3)
      expect(scheme.dark).toHaveLength(2)
      expect(scheme.highlight).toHaveLength(2)
      expect(scheme.feature).toMatch(/^#/)
      expect(scheme.background).toMatch(/^#/)
    }
  })

  it('every scheme shirt does not match any shadow colour', () => {
    for (const scheme of COLOUR_SCHEMES) {
      for (const shadow of scheme.shadow) {
        expect(scheme.shirt).not.toBe(shadow)
      }
    }
  })

  it('every scheme shirt contrasts with its background', () => {
    function luma(hex: string) {
      const r = parseInt(hex.slice(1, 3), 16)
      const g = parseInt(hex.slice(3, 5), 16)
      const b = parseInt(hex.slice(5, 7), 16)
      return 0.299 * r + 0.587 * g + 0.114 * b
    }
    for (const scheme of COLOUR_SCHEMES) {
      const diff = Math.abs(luma(scheme.shirt) - luma(scheme.background))
      expect(diff).toBeGreaterThan(60)
    }
  })
})

describe('getNextSchemeIndex', () => {
  it('advances from 0 to 1', () => {
    expect(getNextSchemeIndex(0)).toBe(1)
  })

  it('wraps from the last index back to 0', () => {
    expect(getNextSchemeIndex(10)).toBe(0)
  })

  it('advances from 3 to 4', () => {
    expect(getNextSchemeIndex(3)).toBe(4)
  })
})
