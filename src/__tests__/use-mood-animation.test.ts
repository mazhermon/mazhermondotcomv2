import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useMoodAnimation } from '@/components/face/use-mood-animation'

const { mockTo, mockSet } = vi.hoisted(() => ({
  mockTo: vi.fn(),
  mockSet: vi.fn(),
}))

vi.mock('gsap', () => ({
  default: {
    registerPlugin: vi.fn(),
    to: mockTo,
    set: mockSet,
  },
}))

// useGSAP mock: call the callback immediately so effects run synchronously in tests
vi.mock('@gsap/react', () => ({
  useGSAP: vi.fn((fn: () => void) => fn()),
}))

function makeContainer() {
  const container = document.createElement('div')
  const browGroup = document.createElement('g')
  browGroup.className = 'rest_brows'
  for (let i = 0; i < 4; i++) {
    browGroup.appendChild(document.createElement('path'))
  }
  container.appendChild(browGroup)
  return container
}

describe('useMoodAnimation', () => {
  beforeEach(() => {
    mockTo.mockClear()
    mockSet.mockClear()
  })

  it('calls gsap.to on the rest_brows group with browGroupTranslateY for grumpy', () => {
    const container = makeContainer()
    const containerRef = { current: container }
    renderHook(() => useMoodAnimation({ containerRef, mood: 'grumpy', reducedMotion: false }))

    const browGroup = container.querySelector('.rest_brows')!
    expect(mockTo).toHaveBeenCalledWith(
      browGroup,
      expect.objectContaining({ y: 15, duration: 0.3, ease: 'power2.out' }),
    )
  })

  it('calls gsap.to on left brow paths with correct rotation for grumpy', () => {
    const container = makeContainer()
    const containerRef = { current: container }
    renderHook(() => useMoodAnimation({ containerRef, mood: 'grumpy', reducedMotion: false }))

    // paths at nth-child(1) and nth-child(3) are left brows
    const paths = container.querySelectorAll('.rest_brows path')
    const leftBrow1 = paths[0]
    expect(mockTo).toHaveBeenCalledWith(
      leftBrow1,
      expect.objectContaining({ rotation: 25, y: 0, transformOrigin: '50% 50%', duration: 0.3 }),
    )
  })

  it('calls gsap.to on right brow paths with correct rotation for grumpy', () => {
    const container = makeContainer()
    const containerRef = { current: container }
    renderHook(() => useMoodAnimation({ containerRef, mood: 'grumpy', reducedMotion: false }))

    const paths = container.querySelectorAll('.rest_brows path')
    const rightBrow1 = paths[1]
    expect(mockTo).toHaveBeenCalledWith(
      rightBrow1,
      expect.objectContaining({ rotation: -25, y: 0, transformOrigin: '50% 50%', duration: 0.3 }),
    )
  })

  it('uses gsap.set instead of gsap.to when reducedMotion is true', () => {
    const container = makeContainer()
    const containerRef = { current: container }
    renderHook(() => useMoodAnimation({ containerRef, mood: 'grumpy', reducedMotion: true }))

    expect(mockSet).toHaveBeenCalled()
    expect(mockTo).not.toHaveBeenCalled()
  })

  it('raises brow group by -10 for thinking mood', () => {
    const container = makeContainer()
    const containerRef = { current: container }
    renderHook(() => useMoodAnimation({ containerRef, mood: 'thinking', reducedMotion: false }))

    const browGroup = container.querySelector('.rest_brows')!
    expect(mockTo).toHaveBeenCalledWith(
      browGroup,
      expect.objectContaining({ y: -10 }),
    )
  })

  it('does nothing when containerRef.current is null', () => {
    const containerRef = { current: null }
    expect(() =>
      renderHook(() => useMoodAnimation({ containerRef, mood: 'happy', reducedMotion: false })),
    ).not.toThrow()
    expect(mockTo).not.toHaveBeenCalled()
  })
})
