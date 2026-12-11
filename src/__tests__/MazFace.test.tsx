import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { fireEvent } from '@testing-library/react'
import MazFace from '@/components/face/MazFace'

const mockGsapTo = vi.hoisted(() => vi.fn())
const mockTriggerFlip = vi.hoisted(() => vi.fn())

const mockGsapSet = vi.hoisted(() => vi.fn())
const mockTimelineTo = vi.hoisted(() => vi.fn())

vi.mock('gsap', () => ({
  default: {
    to: mockGsapTo,
    set: mockGsapSet,
    timeline: () => {
      const tl = { to: (...args: unknown[]) => (mockTimelineTo(...args), tl) }
      return tl
    },
    registerPlugin: vi.fn(),
  },
}))

vi.mock('@/components/face/use-face-animation', () => ({
  useFaceAnimation: () => ({
    triggerFlip: mockTriggerFlip,
    getColourIndex: vi.fn(() => 0),
  }),
}))
vi.mock('@/components/face/use-mouse-tracking', () => ({
  useMouseTracking: () => ({
    leftPupilRef: { current: null },
    rightPupilRef: { current: null },
    lockPupils: vi.fn(),
  }),
}))
vi.mock('@/components/face/use-mood-animation', () => ({
  useMoodAnimation: vi.fn(),
}))

const defaultProps = {
  mood: 'happy' as const,
  colourIndex: 0,
  onMoodChange: vi.fn(),
  playNote: vi.fn(),
}

afterEach(() => {
  cleanup()
  mockGsapTo.mockClear()
  mockTriggerFlip.mockClear()
  defaultProps.playNote.mockClear()
  defaultProps.onMoodChange.mockClear()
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

describe('MazFace taps', () => {
  function setup() {
    const playNote = vi.fn()
    const onMoodChange = vi.fn()
    const utils = render(
      <MazFace
        {...defaultProps}
        playNote={playNote}
        onMoodChange={onMoodChange}
      />,
    )
    // The first render snaps the palette into place; only count taps.
    mockTriggerFlip.mockClear()
    return { ...utils, playNote, onMoodChange }
  }

  it.each([
    ['the hair', '.hair'],
    ['the glasses', '.glasses'],
    ['the cheek', '.rest_face'],
    ['the space around the face', 'svg'],
  ])('tapping %s changes the colours and plays a note', (_name, selector) => {
    const { container, playNote, onMoodChange } = setup()
    fireEvent.click(container.querySelector(selector)!)
    expect(mockTriggerFlip).toHaveBeenCalledTimes(1)
    // No target index means "next palette", not the one already showing.
    expect(mockTriggerFlip).toHaveBeenCalledWith()
    expect(playNote).toHaveBeenCalledTimes(1)
    expect(onMoodChange).not.toHaveBeenCalled()
  })

  it('a second tap away from the features changes the expression', () => {
    const { container, onMoodChange } = setup()
    const hair = container.querySelector('.hair')!
    fireEvent.click(hair)
    expect(onMoodChange).not.toHaveBeenCalled()
    fireEvent.click(hair)
    expect(onMoodChange).toHaveBeenCalledWith('sad')
    // ...and the one after that goes back to colours.
    mockTriggerFlip.mockClear()
    fireEvent.click(hair)
    expect(mockTriggerFlip).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['the mouth', '.rest_mouth'],
    ['an eye', '.smile_eyes'],
  ])('tapping %s changes the mood', (_name, selector) => {
    const { container, playNote, onMoodChange } = setup()
    fireEvent.click(container.querySelector(selector)!)
    expect(onMoodChange).toHaveBeenCalledWith('sad')
    expect(playNote).toHaveBeenCalled()
  })
})

describe('MazFace blink', () => {
  afterEach(() => {
    vi.useRealTimers()
    mockTimelineTo.mockClear()
  })

  it('blinks every few seconds, with lids drawn in the skin colour', () => {
    vi.useFakeTimers()
    const { container } = render(<MazFace {...defaultProps} />)
    const lids = container.querySelectorAll('.blink_lid')
    expect(lids).toHaveLength(2)
    lids.forEach((lid) => expect(lid).toHaveAttribute('aria-hidden', 'true'))
    expect(mockTimelineTo).not.toHaveBeenCalled()
    vi.advanceTimersByTime(8000)
    const blinked = mockTimelineTo.mock.calls.some(
      ([target]) =>
        Array.isArray(target) || (target as NodeList).length !== undefined,
    )
    expect(blinked).toBe(true)
  })
})

describe('MazFace eyes', () => {
  // A clip on the pupil itself moves with the pupil's transform, which let
  // the pupils slide out over the face. The clip belongs on a wrapper.
  it.each([
    ['happy', 'Smile'],
    ['sad', 'Rest'],
  ] as const)(
    'keeps the pupils and lids inside the %s eye whites',
    (mood, shape) => {
      const { container } = render(<MazFace {...defaultProps} mood={mood} />)
      const pupils = container.querySelectorAll('.smile_eye-pupils circle')
      expect(pupils).toHaveLength(2)
      const clips = Array.from(pupils).map((c) => {
        expect(c).not.toHaveAttribute('clip-path')
        return c.parentElement!.getAttribute('clip-path')
      })
      expect(clips).toEqual([`url(#leftEye${shape})`, `url(#rightEye${shape})`])
      expect(container.querySelector(`#leftEye${shape} path`)).not.toBeNull()
      const lidClips = Array.from(container.querySelectorAll('.blink_lid')).map(
        (lid) => lid.parentElement!.getAttribute('clip-path'),
      )
      expect(lidClips).toEqual([
        `url(#leftEye${shape}Lid)`,
        `url(#rightEye${shape}Lid)`,
      ])
    },
  )
})
