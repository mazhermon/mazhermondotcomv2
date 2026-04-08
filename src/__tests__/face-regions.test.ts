import { describe, it, expect } from 'vitest'
import { getRegionFromTarget } from '@/components/face/face-regions'

function mockElement(regionAttr: string | null, parent?: Element): Element {
  const el = {
    getAttribute: (name: string) =>
      name === 'data-region' ? regionAttr : null,
    closest: (selector: string) => {
      if (selector === '[data-region]') {
        if (regionAttr) return el
        if (parent) return parent
        return null
      }
      return null
    },
  } as unknown as Element
  return el
}

describe('getRegionFromTarget', () => {
  it('returns region when target has data-region', () => {
    const el = mockElement('cheek')
    expect(getRegionFromTarget(el)).toBe('cheek')
  })

  it('returns region from closest ancestor with data-region', () => {
    const parent = mockElement('eye')
    const child = mockElement(null, parent)
    expect(getRegionFromTarget(child)).toBe('eye')
  })

  it('returns null when no region found', () => {
    const el = mockElement(null)
    expect(getRegionFromTarget(el)).toBeNull()
  })

  it('returns null for invalid region values', () => {
    const el = mockElement('invalid')
    expect(getRegionFromTarget(el)).toBeNull()
  })
})
