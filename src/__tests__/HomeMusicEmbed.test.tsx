import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AudioGateProvider } from '@/components/audio/AudioGate'
import Home from '@/app/Home'

/* Keep this render deterministic, or coverage drifts between runs:
 *  - the home page picks a random greeting mood on mount (pinned below to
 *    "thinking", so the face's animated recolour path always runs);
 *  - it re-renders once the browser goes idle (a 1.2 s timer in jsdom);
 *  - real GSAP ticks on requestAnimationFrame. */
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
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockReturnValue(0.5) // weighted pick → 'thinking'
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Home hero music section', () => {
  it('renders a SoundCloud embed facade for the 9cups single', () => {
    render(
      <AudioGateProvider>
        <Home drawings={[]} />
      </AudioGateProvider>,
    )
    // Past the idle point, so the post-idle render always happens.
    act(() => vi.advanceTimersByTime(2000))
    expect(
      screen.getByRole('button', {
        name: /Catching a Feeling by 9cups/,
      }),
    ).toBeInTheDocument()
  })
})
