import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createFaceAudio } from '@/components/face/use-face-audio'
import type { SoundTheme } from '@/lib/types'

const mockOscillator = {
  type: 'sine' as OscillatorType,
  frequency: { setValueAtTime: vi.fn(), value: 0 },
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

  /* Mood-owned scales — happy=D Ionian, sad=A Aeolian (reversed),
   * grumpy=E Phrygian, thinking=F Lydian. The theme controls timbre
   * only. Asserting the first/expected note of each scale guards
   * against accidental mode swaps. */
  it('happy plays D Ionian — first note is D4 (293.66)', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'happy')
    audio.playNote(0)
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(293.66, 0)
  })

  it('wraps note index across the 8-note scale', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'happy')
    audio.playNote(10)
    // happy D-major has 8 notes; 10 % 8 = 2 → F#4 (369.99)
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(369.99, 0)
  })

  it('sets the waveform from the theme', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'happy')
    audio.playNote(0)
    expect(mockOscillator.type).toBe('triangle')
  })

  it('sad plays A natural minor reversed — first note is A4 (440)', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'sad')
    audio.playNote(0)
    // A natural minor [A3..A4] reversed → [A4, G4, F4, ...]; first = 440
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(440, 0)
  })

  it('grumpy plays E Phrygian — first note is E3 (164.81)', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'grumpy')
    audio.playNote(0)
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(164.81, 0)
  })

  it('thinking plays F Lydian — first note is F4 (349.23)', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'thinking')
    audio.playNote(0)
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(349.23, 0)
  })
})
