import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import HomeShell from '@/components/shared/HomeShell'
import { COLOUR_SCHEMES } from '@/components/face/colour-schemes'

vi.mock('gsap', () => ({
  default: {
    to: vi.fn(),
    set: vi.fn(),
    fromTo: vi.fn(),
    timeline: vi.fn(() => {
      const tl = {
        to: vi.fn().mockReturnThis(),
        fromTo: vi.fn().mockReturnThis(),
        call: vi.fn().mockReturnThis(),
      }
      return tl
    }),
    registerPlugin: vi.fn(),
  },
}))

vi.mock('@gsap/react', () => ({
  useGSAP: (fn: () => void) => {
    fn()
  },
}))

vi.mock('@/components/face/use-face-animation', () => ({
  useFaceAnimation: () => ({
    triggerFlip: vi.fn(),
    getColourIndex: vi.fn(() => 0),
    getIsFlipped: vi.fn(() => false),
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

vi.mock('@/components/face/use-face-audio', () => ({
  useFaceAudio: () => ({ playNote: vi.fn() }),
}))

vi.mock('@/components/shared/CodeFigure', () => ({
  default: () => <div data-testid="code-figure-mock" />,
}))

vi.mock('@/components/shared/LifeFigure', () => ({
  default: () => <div data-testid="life-figure-mock" />,
}))

afterEach(() => cleanup())

describe('HomeShell', () => {
  it('sets --scheme-bg from the active scheme on the wrapper', () => {
    const { container } = render(<HomeShell />)
    const wrapper = container.querySelector('[data-home-shell]') as HTMLElement
    expect(wrapper.style.getPropertyValue('--scheme-bg')).toBe(
      COLOUR_SCHEMES[0].background,
    )
  })

  it('renders the live announcer region for mood changes', () => {
    render(<HomeShell />)
    const announcer = document.getElementById('face-announcer')
    expect(announcer).not.toBeNull()
    expect(announcer?.getAttribute('aria-live')).toBe('polite')
  })

  it('renders the four category sections in spec order Code → Music → Mazmatics → Drawing', () => {
    render(<HomeShell />)
    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent ?? '')
    expect(headings).toHaveLength(4)
    expect(headings[0]).toMatch(/^Code/)
    expect(headings[1]).toMatch(/^Music/)
    expect(headings[2]).toMatch(/^Mazmatics/)
    expect(headings[3]).toMatch(/^Loose sheets/)
  })

  it('renders the footer with wordmark', () => {
    render(<HomeShell />)
    const footers = screen.getAllByText('Maz Hermon')
    expect(footers.length).toBeGreaterThanOrEqual(1)
  })
})
