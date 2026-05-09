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

const mockAudioContext = {
  createOscillator: vi.fn(() => mockOscillator),
  createGain: vi.fn(() => mockGain),
  createBiquadFilter: vi.fn(() => mockFilter),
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

  it('plays a note at the given index', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'happy')
    audio.playNote(0)

    expect(mockAudioContext.createOscillator).toHaveBeenCalled()
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(
      DEFAULT_THEME.majorNotes[0],
      0,
    )
    expect(mockOscillator.start).toHaveBeenCalled()
    expect(mockOscillator.stop).toHaveBeenCalled()
  })

  it('wraps note index if out of bounds', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'happy')
    audio.playNote(10)

    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(
      DEFAULT_THEME.majorNotes[10 % DEFAULT_THEME.majorNotes.length],
      0,
    )
  })

  it('sets the waveform from the theme', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_THEME, 'happy')
    audio.playNote(0)

    expect(mockOscillator.type).toBe('triangle')
  })

  it('uses majorNotes for happy mood', () => {
    const theme: SoundTheme = {
      name: 'Test',
      majorNotes: [440, 880],
      minorNotes: [466.16, 932.33],
      waveform: 'sine',
      attack: 0.01,
      decay: 0.1,
      sustain: 0.05,
      release: 0.1,
      gain: 0.3,
    }
    const audio = createFaceAudio(mockAudioContext, theme, 'happy')
    audio.playNote(0)
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(440, 0)
  })

  it('uses minorNotes for grumpy mood', () => {
    const theme: SoundTheme = {
      name: 'Test',
      majorNotes: [440, 880],
      minorNotes: [466.16, 932.33],
      waveform: 'sine',
      attack: 0.01,
      decay: 0.1,
      sustain: 0.05,
      release: 0.1,
      gain: 0.3,
    }
    const audio = createFaceAudio(mockAudioContext, theme, 'grumpy')
    audio.playNote(0)
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(466.16, 0)
  })

  it('plays sad notes in descending order (reversed minor scale)', () => {
    const theme: SoundTheme = {
      name: 'Test',
      majorNotes: [440, 880],
      minorNotes: [466.16, 932.33],
      waveform: 'sine',
      attack: 0.01,
      decay: 0.1,
      sustain: 0.05,
      release: 0.1,
      gain: 0.3,
    }
    const audio = createFaceAudio(mockAudioContext, theme, 'sad')
    audio.playNote(0)
    // index 0 → first item of reversed minor → 932.33 (was the last note)
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(932.33, 0)
  })
})
