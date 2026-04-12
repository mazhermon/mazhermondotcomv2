import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import MazFace from '@/components/face/MazFace'

// Stub GSAP and audio to avoid browser APIs in test env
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
  schemeIndex: 0,
  onMoodChange: vi.fn(),
  onSchemeChange: vi.fn(),
  playNote: vi.fn(),
}

describe('MazFace playNote prop', () => {
  it('accepts playNote as a prop without error', () => {
    expect(() => render(<MazFace {...defaultProps} />)).not.toThrow()
  })
})
