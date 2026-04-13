import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { fireEvent } from '@testing-library/react'
import MazFace from '@/components/face/MazFace'

const mockGsapTo = vi.hoisted(() => vi.fn())

vi.mock('gsap', () => ({
  default: { to: mockGsapTo, registerPlugin: vi.fn() },
}))

vi.mock('@/components/face/use-face-animation', () => ({
  useFaceAnimation: () => ({
    triggerFlip: vi.fn(),
    getSchemeIndex: vi.fn(() => 0),
  }),
}))
vi.mock('@/components/face/use-mouse-tracking', () => ({
  useMouseTracking: () => ({ leftPupilRef: { current: null }, rightPupilRef: { current: null } }),
}))
vi.mock('@/components/face/use-mood-animation', () => ({
  useMoodAnimation: vi.fn(),
}))

const defaultProps = {
  mood: 'happy' as const,
  colourIndex: 0,
  flipKey: 0,
  onMoodChange: vi.fn(),
  onSchemeChange: vi.fn(),
  playNote: vi.fn(),
}

afterEach(() => {
  cleanup()
  mockGsapTo.mockClear()
})

describe('MazFace playNote prop', () => {
  it('accepts playNote as a prop without error', () => {
    expect(() => render(<MazFace {...defaultProps} />)).not.toThrow()
  })
})

describe('MazFace hover opacity', () => {
  it('handles mouseenter without error when a known group is present', () => {
    const { container } = render(<MazFace {...defaultProps} />)
    const svg = container.querySelector('svg')!
    expect(() => fireEvent.mouseEnter(svg)).not.toThrow()
    expect(() => fireEvent.mouseLeave(svg)).not.toThrow()
  })

  it('does not call gsap.to if no matching group is found on mouseenter', () => {
    const { container } = render(<MazFace {...defaultProps} />)
    const svg = container.querySelector('svg')!

    // Fire mouseenter on an element outside any FLIP group
    fireEvent.mouseEnter(svg, { target: svg })
    expect(mockGsapTo).not.toHaveBeenCalled()
  })
})
