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

  // mouth elements — needed for Task 2 mouth animation tests
  const defaultMouth = document.createElement('path')
  defaultMouth.className = 'rest_mouth_default'
  container.appendChild(defaultMouth)

  const frownMouth = document.createElement('path')
  frownMouth.className = 'rest_mouth_frown'
  container.appendChild(frownMouth)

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
      expect.objectContaining({ y: 0, duration: 0.3, ease: 'back.out(1.6)' }),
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
      expect.objectContaining({ rotation: 10, y: 5, transformOrigin: '50% 50%', duration: 0.3 }),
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
      expect.objectContaining({ rotation: -10, y: 5, transformOrigin: '50% 50%', duration: 0.3 }),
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

  it('fades in frown mouth and fades out default mouth for sad mood', () => {
    const container = makeContainer()
    const containerRef = { current: container }
    renderHook(() => useMoodAnimation({ containerRef, mood: 'sad', reducedMotion: false }))

    const defaultMouth = container.querySelector('.rest_mouth_default')!
    const frownMouth = container.querySelector('.rest_mouth_frown')!

    expect(mockTo).toHaveBeenCalledWith(
      defaultMouth,
      expect.objectContaining({ opacity: 0, duration: 0.15 }),
    )
    expect(mockTo).toHaveBeenCalledWith(
      frownMouth,
      expect.objectContaining({ opacity: 1, duration: 0.15 }),
    )
  })

  it('shows default mouth and hides frown for non-sad mood', () => {
    const container = makeContainer()
    const containerRef = { current: container }
    renderHook(() => useMoodAnimation({ containerRef, mood: 'grumpy', reducedMotion: false }))

    const defaultMouth = container.querySelector('.rest_mouth_default')!
    const frownMouth = container.querySelector('.rest_mouth_frown')!

    expect(mockTo).toHaveBeenCalledWith(
      defaultMouth,
      expect.objectContaining({ opacity: 1, duration: 0.15 }),
    )
    expect(mockTo).toHaveBeenCalledWith(
      frownMouth,
      expect.objectContaining({ opacity: 0, duration: 0.15 }),
    )
  })

  it('uses gsap.set for mouth elements when reducedMotion is true', () => {
    const container = makeContainer()
    const containerRef = { current: container }
    renderHook(() => useMoodAnimation({ containerRef, mood: 'sad', reducedMotion: true }))

    const defaultMouth = container.querySelector('.rest_mouth_default')!
    const frownMouth = container.querySelector('.rest_mouth_frown')!

    expect(mockSet).toHaveBeenCalledWith(
      defaultMouth,
      expect.objectContaining({ opacity: 0 }),
    )
    expect(mockSet).toHaveBeenCalledWith(
      frownMouth,
      expect.objectContaining({ opacity: 1 }),
    )
    expect(mockTo).not.toHaveBeenCalled()
  })
})
