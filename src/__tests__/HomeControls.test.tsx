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
    expect(names).toEqual(['happy', 'pensive', 'critical', 'considering'])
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

  it('offers the dotty face as an on/off switch, apart from the moods', () => {
    renderHome()
    const dotty = screen.getByRole('switch', { name: 'Dotty face' })
    expect(dotty).toHaveAttribute('aria-checked', 'false')
    expect(
      screen.getByRole('radiogroup', { name: 'Select mood' }).contains(dotty),
    ).toBe(false)
  })
})
