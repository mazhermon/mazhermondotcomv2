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

describe('SoundNudge', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('stays out of the hero on load, then appears once the visitor scrolls', () => {
    render(<Harness />)
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.queryByRole('dialog')).toBeNull()
    act(() => {
      Object.defineProperty(window, 'scrollY', {
        value: 400,
        configurable: true,
      })
      window.dispatchEvent(new Event('scroll'))
    })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
  })

  it('appears after a pause on first visit', () => {
    render(<Harness />)
    expect(screen.queryByRole('dialog')).toBeNull()
    act(() => vi.advanceTimersByTime(10000))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('enables sound and dismisses when the enable button is clicked', () => {
    render(<Harness />)
    act(() => vi.advanceTimersByTime(10000))
    fireEvent.click(screen.getByRole('button', { name: /turn on sound/i }))
    expect(screen.getByTestId('gate-enabled').textContent).toBe('true')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(sessionStorage.getItem('mh:sound-nudge')).toBe('dismissed')
  })

  it('does not appear when already dismissed this session', () => {
    sessionStorage.setItem('mh:sound-nudge', 'dismissed')
    render(<Harness />)
    act(() => vi.advanceTimersByTime(10000))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
