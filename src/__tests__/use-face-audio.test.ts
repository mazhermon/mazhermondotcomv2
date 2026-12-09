import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  createFaceAudio,
  moodNoteFrequency,
} from '@/components/face/use-face-audio'
import type { SoundTheme } from '@/lib/types'

const mockOscillator = {
  type: 'sine' as OscillatorType,
  frequency: {
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    value: 0,
  },
  connect: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}

const mockGain = {
  gain: {
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  },
  connect: vi.fn(),
}

const mockFilter = {
  type: 'lowpass' as BiquadFilterType,
  frequency: { value: 0 },
  connect: vi.fn(),
}

const mockDelay = {
  delayTime: { value: 0 },
  connect: vi.fn(() => mockDelay),
}

const mockAudioContext = {
  createOscillator: vi.fn(() => mockOscillator),
  createGain: vi.fn(() => mockGain),
  createBiquadFilter: vi.fn(() => mockFilter),
  createDelay: vi.fn(() => mockDelay),
  destination: {},
  currentTime: 0,
} as unknown as AudioContext

const DEFAULT_THEME: SoundTheme = {
  name: 'Xylophone Pentatonic',
  majorNotes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
  minorNotes: [523.25, 622.25, 698.46, 783.99, 932.33, 1046.5],
  waveform: 'triangle',
  attack: 0.01,
  decay: 0.3,
  sustain: 0.05,
  release: 0.2,
  gain: 0.4,
  filterFreq: 4000,
}

describe('createFaceAudio', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /* Each mood owns its melodic path. When the caller passes the phrase
   * length (the mood word's letter count) the phrase is aligned so its
   * last note lands on the path's end — the tonic — so every word
   * resolves. Without a length, index 0 is the start of the path. */
  const freqs = () =>
    mockOscillator.frequency.setValueAtTime.mock.calls.map((c) => c[0])

  it('happy rises through a G-major arpeggio and resolves on G5', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'happy')
    for (let i = 0; i < 5; i++) audio.playNote(i, 5)
    // primary + sparkle voice per note → take every primary (even) call
    const primaries = freqs().filter((_, i) => i % 2 === 0)
    expect(primaries).toEqual([293.66, 392.0, 493.88, 587.33, 783.99]) // D4 G4 B4 D5 G5
  })

  it('happy uses its own bright triangle voice regardless of theme', () => {
    const audio = createFaceAudio(
      mockAudioContext,
      { ...DEFAULT_THEME, waveform: 'sawtooth' },
      'happy',
    )
    audio.playNote(0)
    expect(mockAudioContext.createOscillator).toHaveBeenCalledTimes(2) // + sparkle
  })

  it('sad descends in A natural minor and resolves on A3', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'sad')
    for (let i = 0; i < 7; i++) audio.playNote(i, 7)
    const primaries = freqs().filter((_, i) => i % 2 === 0)
    // G4 F4 E4 D4 C4 B3 A3 — strictly falling, ending on the tonic
    expect(primaries).toEqual([
      392.0, 349.23, 329.63, 293.66, 261.63, 246.94, 220.0,
    ])
  })

  it('sad notes sigh — pitch droops over each note', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'sad')
    audio.playNote(0, 7)
    expect(
      mockOscillator.frequency.exponentialRampToValueAtTime,
    ).toHaveBeenCalled()
    const [target] =
      mockOscillator.frequency.exponentialRampToValueAtTime.mock.calls[0]
    expect(target).toBeLessThan(392.0)
  })

  it('sad notes ring longer than happy notes', () => {
    const stopAt = (mood: 'happy' | 'sad') => {
      vi.clearAllMocks()
      createFaceAudio(mockAudioContext, DEFAULT_THEME, mood).playNote(0)
      return mockOscillator.stop.mock.calls[0][0]
    }
    expect(stopAt('sad')).toBeGreaterThan(stopAt('happy') * 2)
  })

  it('without a phrase length, continues past the path an octave away', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'happy')
    audio.playNote(6) // happy path has 6 notes → wraps to start, +1 octave
    expect(freqs()[0]).toBeCloseTo(246.94 * 2, 2) // B3 → B4
  })

  it('grumpy plays E Phrygian — first note is E3 (164.81)', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'grumpy')
    audio.playNote(0)
    expect(freqs()[0]).toBe(164.81)
  })

  it('thinking plays F Lydian — first note is F4 (349.23)', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'thinking')
    audio.playNote(0)
    expect(freqs()[0]).toBe(349.23)
  })

  it('long phrases continue past an octave-closed path without repeating the octave', () => {
    // thinking path F4..F5 (8 notes incl. octave); 11 letters → … E5 F5 G5 A5 B5
    const got = Array.from({ length: 11 }, (_, i) =>
      moodNoteFrequency('thinking', i, 11),
    )
    expect(got.slice(6).map((f) => Math.round(f))).toEqual([
      659, 698, 784, 880, 988,
    ])
  })
})

describe('useFaceAudio unlock', () => {
  it('creates and resumes the audio context straight away, inside the tap', async () => {
    const { renderHook } = await import('@testing-library/react')
    const { useFaceAudio } = await import('@/components/face/use-face-audio')
    const resume = vi.fn(async () => {})
    const created: unknown[] = []
    class FakeCtx extends EventTarget {
      state = 'suspended'
      resume = resume
      suspend = vi.fn()
      constructor() {
        super()
        created.push(this)
      }
    }
    vi.stubGlobal('AudioContext', FakeCtx)
    const { result } = renderHook(() => useFaceAudio(DEFAULT_THEME, 'happy'))
    expect(created).toHaveLength(0)
    result.current.unlock()
    expect(created).toHaveLength(1)
    expect(resume).toHaveBeenCalledTimes(1)
    vi.unstubAllGlobals()
  })
})
