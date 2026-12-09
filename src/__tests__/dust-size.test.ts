import { describe, expect, it } from 'vitest'
import { DESKTOP_DUST, dustForWidth } from '@/lib/dust-size'

describe('dustForWidth', () => {
  it('uses the desktop settings for a desktop-sized face', () => {
    expect(dustForWidth(700)).toEqual(DESKTOP_DUST)
    expect(dustForWidth(840)).toEqual(DESKTOP_DUST)
  })

  it('uses fewer, smaller dots on a phone', () => {
    const phone = dustForWidth(292) // 78vmin on a 375px-wide phone
    expect(phone.count).toBeLessThan(DESKTOP_DUST.count / 2)
    expect(phone.radius).toBeLessThan(DESKTOP_DUST.radius)
  })

  it('keeps the face looking the same density at any size', () => {
    // Dots' total area relative to the face's area stays about the same.
    const cover = (w: number) => {
      const d = dustForWidth(w)
      return (d.count * d.radius ** 2) / w ** 2
    }
    expect(cover(292) / cover(700)).toBeGreaterThan(0.85)
    expect(cover(292) / cover(700)).toBeLessThan(1.15)
  })

  it('never drops below a sensible number of dots', () => {
    expect(dustForWidth(40).count).toBeGreaterThanOrEqual(3000)
  })
})
