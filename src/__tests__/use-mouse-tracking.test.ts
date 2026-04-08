import { describe, it, expect } from 'vitest'
import { clampPupilOffset } from '@/components/face/use-mouse-tracking'

describe('clampPupilOffset', () => {
  it('returns zero offset when cursor is at eye centre', () => {
    const result = clampPupilOffset(0, 0, 4)
    expect(result.x).toBe(0)
    expect(result.y).toBe(0)
  })

  it('clamps to max radius when cursor is far away', () => {
    const result = clampPupilOffset(1000, 0, 4)
    expect(result.x).toBeCloseTo(4)
    expect(result.y).toBeCloseTo(0)
  })

  it('clamps diagonal movement to radius', () => {
    const result = clampPupilOffset(1000, 1000, 4)
    const distance = Math.sqrt(result.x ** 2 + result.y ** 2)
    expect(distance).toBeCloseTo(4)
  })

  it('preserves direction when within radius', () => {
    const result = clampPupilOffset(2, 1, 4)
    expect(result.x).toBeCloseTo(2)
    expect(result.y).toBeCloseTo(1)
  })
})
