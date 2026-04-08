import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createFaceAudio } from '@/components/face/use-face-audio'
import { DEFAULT_SOUND_THEME } from '@/components/face/sound-themes'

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

describe('createFaceAudio', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('plays a note at the given index', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_SOUND_THEME)
    audio.playNote(0)

    expect(mockAudioContext.createOscillator).toHaveBeenCalled()
    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(
      DEFAULT_SOUND_THEME.notes[0],
      0,
    )
    expect(mockOscillator.start).toHaveBeenCalled()
    expect(mockOscillator.stop).toHaveBeenCalled()
  })

  it('wraps note index if out of bounds', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_SOUND_THEME)
    audio.playNote(10)

    expect(mockOscillator.frequency.setValueAtTime).toHaveBeenCalledWith(
      DEFAULT_SOUND_THEME.notes[4],
      0,
    )
  })

  it('sets the waveform from the theme', () => {
    const audio = createFaceAudio(mockAudioContext, DEFAULT_SOUND_THEME)
    audio.playNote(0)

    expect(mockOscillator.type).toBe('triangle')
  })
})
