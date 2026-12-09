import { render, screen, act, fireEvent, cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AudioGateProvider, useAudioGate } from '@/components/audio/AudioGate'
import SoundNudge from '@/components/audio/SoundNudge'

function Harness() {
  return (
    <AudioGateProvider>
      <SoundNudge />
      <GateProbe />
    </AudioGateProvider>
  )
}
function GateProbe() {
  return (
    <span data-testid="gate-enabled">{String(useAudioGate().enabled)}</span>
  )
}

const MINUTE = 60_000

function scrollTo(y: number) {
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
    window.dispatchEvent(new Event('scroll'))
  })
}

describe('SoundNudge', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
    vi.useRealTimers()
  })

  it('stays out of the hero on load, then appears once the visitor scrolls', () => {
    render(<Harness />)
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.queryByRole('dialog')).toBeNull()
    scrollTo(400)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('appears after a pause on first visit', () => {
    render(<Harness />)
    expect(screen.queryByRole('dialog')).toBeNull()
    act(() => vi.advanceTimersByTime(10000))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('enables sound and goes away for good when the enable button is clicked', () => {
    render(<Harness />)
    act(() => vi.advanceTimersByTime(10000))
    fireEvent.click(screen.getByRole('button', { name: /turn on sound/i }))
    expect(screen.getByTestId('gate-enabled').textContent).toBe('true')
    expect(screen.queryByRole('dialog')).toBeNull()
    act(() => vi.advanceTimersByTime(60 * MINUTE))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('stays dismissed while the visitor keeps scrolling', () => {
    render(<Harness />)
    scrollTo(400)
    fireEvent.click(screen.getByRole('button', { name: /not now/i }))
    scrollTo(900)
    scrollTo(1400)
    act(() => vi.advanceTimersByTime(14 * MINUTE))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('comes back once, 15 minutes later, as a reminder', () => {
    render(<Harness />)
    scrollTo(400)
    expect(screen.queryByText(/just a reminder/i)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /dismiss/i }))

    act(() => vi.advanceTimersByTime(15 * MINUTE))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/just a reminder/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /not now/i }))
    act(() => vi.advanceTimersByTime(120 * MINUTE))
    scrollTo(2000)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('remembers a dismissal across page loads', () => {
    const first = render(<Harness />)
    scrollTo(400)
    fireEvent.click(screen.getByRole('button', { name: /not now/i }))
    first.unmount()

    act(() => vi.advanceTimersByTime(5 * MINUTE))
    render(<Harness />)
    scrollTo(800)
    act(() => vi.advanceTimersByTime(9 * MINUTE))
    expect(screen.queryByRole('dialog')).toBeNull()
    act(() => vi.advanceTimersByTime(1 * MINUTE))
    expect(screen.getByText(/just a reminder/i)).toBeInTheDocument()
  })
})
