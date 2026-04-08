import type { SoundTheme } from '@/lib/types'

export const SOUND_THEMES: SoundTheme[] = [
  {
    name: 'Xylophone Pentatonic',
    notes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
    waveform: 'triangle',
    attack: 0.01,
    decay: 0.3,
    sustain: 0.05,
    release: 0.2,
    gain: 0.4,
    filterFreq: 4000,
  },
]

export const DEFAULT_SOUND_THEME: SoundTheme = SOUND_THEMES[0]
