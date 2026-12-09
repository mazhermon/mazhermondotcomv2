import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AudioGateProvider } from '@/components/audio/AudioGate'
import Home from '@/app/Home'

/* Same deterministic setup as HomeMusicEmbed.test.tsx: no real GSAP, fake
 * timers past the idle point, and the greeting mood pinned to 'thinking'. */
const chain = (): Record<string, unknown> =>
  new Proxy(
    {},
    { get: (_, key) => (key === 'then' ? undefined : vi.fn(() => chain())) },
  )

vi.mock('gsap', () => ({
  default: {
    registerPlugin: vi.fn(),
    to: vi.fn(),
    set: vi.fn(),
    fromTo: vi.fn(),
    delayedCall: vi.fn(),
    timeline: vi.fn(() => chain()),
  },
}))
vi.mock('@gsap/react', () => ({
  useGSAP: vi.fn((fn?: unknown) => {
    if (typeof fn === 'function') fn()
    return { contextSafe: <T,>(f: T) => f }
  }),
}))

// The dotty face is a canvas drawing; jsdom has no canvas, so stand it in.
vi.mock('@/components/face-experiments/FaceParticles2D', () => ({
  default: () => <div data-testid="dotty-face" />,
}))

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function renderHome() {
  render(
    <AudioGateProvider>
      <Home drawings={[]} />
    </AudioGateProvider>,
  )
  act(() => vi.advanceTimersByTime(2000))
}

describe('Home face controls', () => {
  it('labels the mood buttons with the words the face shows', () => {
    renderHome()
    const group = screen.getByRole('radiogroup', { name: 'Select mood' })
    const names = Array.from(group.querySelectorAll('[role="radio"]')).map(
      (b) => b.textContent,
    )
    expect(names).toEqual([
      'happy',
      'pensive',
      'critical',
      'considering',
      'dotty',
    ])
    expect(screen.getByRole('radio', { name: 'considering' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  it('selecting a mood checks only that button', async () => {
    renderHome()
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await user.click(screen.getByRole('radio', { name: 'pensive' }))
    expect(screen.getByRole('radio', { name: 'pensive' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByRole('radio', { name: 'considering' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
  })

  it('introduces the moods with a plain label', () => {
    renderHome()
    const group = screen.getByRole('radiogroup', { name: 'Select mood' })
    const label = screen.getByText('Currently feeling')
    expect(
      label.compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('puts the mood buttons straight after the face', () => {
    renderHome()
    const face = screen.getByRole('group', {
      name: /Interactive face illustration/,
    })
    const moods = screen.getByRole('radiogroup', { name: 'Select mood' })
    const title = screen.getByRole('heading', { level: 1 })
    // Reading order (and the phone layout): name, face, then the moods.
    expect(
      title.compareDocumentPosition(face) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      face.compareDocumentPosition(moods) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('dotty is a mood that draws the face in dots, with its sliders', async () => {
    renderHome()
    const dotty = screen.getByRole('radio', { name: 'dotty' })
    expect(dotty).toHaveAttribute('aria-checked', 'false')
    expect(screen.queryByRole('slider', { name: /dust count/i })).toBeNull()

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    await user.click(dotty)
    expect(dotty).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: 'considering' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
    expect(screen.getByTestId('dotty-face')).toBeInTheDocument()
    expect(screen.getAllByRole('slider')).toHaveLength(2)

    await user.click(screen.getByRole('radio', { name: 'happy' }))
    expect(screen.queryByTestId('dotty-face')).toBeNull()
    expect(screen.queryAllByRole('slider')).toHaveLength(0)
  })
})

describe('Home code figure', () => {
  it('can be widened to the full page width and back', async () => {
    renderHome()
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const wide = screen.getByRole('button', { name: /full width/i })
    expect(wide).toHaveAttribute('aria-pressed', 'false')
    const section = wide.closest('section')!
    expect(section).not.toHaveAttribute('data-wide')

    await user.click(wide)
    expect(wide).toHaveAttribute('aria-pressed', 'true')
    expect(section).toHaveAttribute('data-wide')

    await user.click(wide)
    expect(section).not.toHaveAttribute('data-wide')
  })

  it('quietly invites you to click the dots', () => {
    renderHome()
    expect(screen.getByText(/click it, if you can/i)).toBeInTheDocument()
  })
})
