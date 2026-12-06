import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AudioGateProvider, useAudioGate } from '@/components/audio/AudioGate'
import MusicGrid from '@/components/home/MusicGrid'

/* A minimal fake Web Audio graph: enough for the synth to build its
 * nodes, and records every oscillator so tests can assert what played. */
const played: { freq: number; start: number }[] = []
let clock = 0

function param(value = 0) {
  return {
    value,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  }
}
function node() {
  const n = { connect: vi.fn(() => n), disconnect: vi.fn() }
  return n
}
class FakeAudioContext extends EventTarget {
  state = 'running'
  sampleRate = 8000
  destination = node()
  get currentTime() {
    return clock
  }
  createGain() {
    return { ...node(), gain: param(1) }
  }
  createBiquadFilter() {
    return { ...node(), type: '', frequency: param(), Q: param() }
  }
  createConvolver() {
    return { ...node(), buffer: null }
  }
  createDynamicsCompressor() {
    return {
      ...node(),
      threshold: param(),
      knee: param(),
      ratio: param(),
      attack: param(),
      release: param(),
    }
  }
  createBuffer(_ch: number, length: number) {
    return { getChannelData: () => new Float32Array(length) }
  }
  createOscillator() {
    const osc = {
      ...node(),
      type: '',
      frequency: param(),
      start: (t: number) =>
        played.push({ freq: osc.frequency.value, start: t }),
      stop: vi.fn(),
    }
    return osc
  }
  resume = vi.fn()
  suspend = vi.fn()
  close = vi.fn()
}

function GateProbe() {
  return <span data-testid="sound">{String(useAudioGate().enabled)}</span>
}
function renderGrid(initialEnabled = false) {
  return render(
    <AudioGateProvider initialEnabled={initialEnabled}>
      <MusicGrid />
      <GateProbe />
    </AudioGateProvider>,
  )
}
const cell = (name: string, step: number) =>
  screen.getByRole('gridcell', { name: `${name}, step ${step}` })
/** Each note is three oscillators (sine/saw/square); count notes by sine. */
const notesPlayed = () => played.filter((_, i) => i % 3 === 0)

beforeEach(() => {
  played.length = 0
  clock = 0
  vi.useFakeTimers()
  vi.stubGlobal('AudioContext', FakeAudioContext)
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('MusicGrid layout', () => {
  it('is an 8×8 grid with one pitch per row, A minor pentatonic from D5 down to A3', () => {
    renderGrid()
    const rows = within(screen.getByRole('grid')).getAllByRole('row')
    expect(rows).toHaveLength(8)
    const rowNotes = rows.map((r) => {
      const names = within(r)
        .getAllByRole('gridcell')
        .map((c) => c.getAttribute('aria-label')!.split(',')[0])
      expect(new Set(names).size).toBe(1)
      return names[0]
    })
    expect(rowNotes).toEqual(['D5', 'C5', 'A4', 'G4', 'E4', 'D4', 'C4', 'A3'])
  })

  it('starts with a starter loop selected', () => {
    renderGrid()
    expect(cell('A3', 1)).toHaveAttribute('aria-selected', 'true')
    expect(cell('D5', 1)).toHaveAttribute('aria-selected', 'false')
  })
})

describe('MusicGrid interaction', () => {
  it('toggles a square on click and plays its note when sound is on', () => {
    renderGrid(true)
    fireEvent.click(cell('D5', 1))
    expect(cell('D5', 1)).toHaveAttribute('aria-selected', 'true')
    expect(notesPlayed().map((n) => Math.round(n.freq))).toEqual([587]) // D5
    fireEvent.click(cell('D5', 1))
    expect(cell('D5', 1)).toHaveAttribute('aria-selected', 'false')
  })

  it('stays silent with sound off, but still selects', () => {
    renderGrid(false)
    fireEvent.click(cell('E4', 3))
    expect(cell('E4', 3)).toHaveAttribute('aria-selected', 'true')
    expect(played).toHaveLength(0)
  })

  it('throttles repeated hover on the same square', () => {
    renderGrid(true)
    fireEvent.pointerEnter(cell('C4', 2))
    fireEvent.pointerEnter(cell('C4', 2))
    expect(notesPlayed()).toHaveLength(1)
  })

  it('moves focus with arrow keys and toggles with Space', () => {
    renderGrid()
    const start = cell('A4', 4)
    start.focus()
    fireEvent.keyDown(start, { key: 'ArrowUp' })
    expect(cell('C5', 4)).toHaveFocus()
    fireEvent.keyDown(cell('C5', 4), { key: 'ArrowRight' })
    expect(cell('C5', 5)).toHaveFocus()
    fireEvent.keyDown(cell('C5', 5), { key: ' ' })
    expect(cell('C5', 5)).toHaveAttribute('aria-selected', 'true')
  })

  it('does not move focus off the edge of the board', () => {
    renderGrid()
    cell('D5', 1).focus()
    fireEvent.keyDown(cell('D5', 1), { key: 'ArrowUp' })
    fireEvent.keyDown(cell('D5', 1), { key: 'ArrowLeft' })
    expect(cell('D5', 1)).toHaveFocus()
  })

  it('Clear empties the loop and then disables itself', () => {
    renderGrid()
    const clear = screen.getByRole('button', { name: 'Clear' })
    fireEvent.click(clear)
    expect(screen.queryAllByRole('gridcell', { selected: true })).toHaveLength(
      0,
    )
    expect(clear).toBeDisabled()
  })
})

describe('MusicGrid sequencer', () => {
  it('Play turns sound on and schedules the selected squares column by column', () => {
    renderGrid(false)
    fireEvent.click(screen.getByRole('button', { name: /play loop/i }))
    expect(screen.getByTestId('sound').textContent).toBe('true')
    expect(screen.getByRole('button', { name: /stop/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    // Run the audio clock for one bar (8 eighth notes at 104 bpm ≈ 2.3 s).
    for (let i = 0; i < 100; i++) {
      clock += 0.025
      act(() => vi.advanceTimersByTime(25))
    }
    // The starter loop has 10 squares; one pass through the bar plays each once.
    const firstBar = notesPlayed().filter(
      (n) => n.start < 0.05 + (60 / 104 / 2) * 8 - 1e-6,
    )
    expect(firstBar).toHaveLength(10)
    // Column 1 is a root + fifth: A3 and E4, together on the first step.
    const step1 = firstBar
      .filter((n) => n.start === firstBar[0].start)
      .map((n) => Math.round(n.freq))
    expect(step1.sort((a, b) => a - b)).toEqual([220, 330])
  })

  it('Stop ends scheduling', () => {
    renderGrid(true)
    fireEvent.click(screen.getByRole('button', { name: /play loop/i }))
    fireEvent.click(screen.getByRole('button', { name: /stop/i }))
    const count = played.length
    clock += 2
    act(() => vi.advanceTimersByTime(2000))
    expect(played.length).toBe(count)
  })
})

describe('MusicGrid synth controls', () => {
  it('labels each slider with its current value', () => {
    renderGrid()
    expect(
      screen.getByRole('slider', { name: 'TEMPO: 104 bpm' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('slider', { name: 'CUTOFF: 1.4kHz' }),
    ).toBeInTheDocument()
  })

  it('maps the log-scale cutoff slider back to Hz', () => {
    renderGrid()
    const cutoff = screen.getByRole('slider', { name: /^CUTOFF/ })
    fireEvent.change(cutoff, { target: { value: '0' } })
    expect(
      screen.getByRole('slider', { name: 'CUTOFF: 80Hz' }),
    ).toBeInTheDocument()
    fireEvent.change(cutoff, { target: { value: '1' } })
    expect(
      screen.getByRole('slider', { name: 'CUTOFF: 18.0kHz' }),
    ).toBeInTheDocument()
  })

  it('changes tempo', () => {
    renderGrid()
    fireEvent.change(screen.getByRole('slider', { name: /^TEMPO/ }), {
      target: { value: '120' },
    })
    expect(
      screen.getByRole('slider', { name: 'TEMPO: 120 bpm' }),
    ).toBeInTheDocument()
  })
})
