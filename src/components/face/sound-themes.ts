import type { SoundTheme } from '@/lib/types'

export const SOUND_THEMES: SoundTheme[] = [
  {
    // Pairs with: Original (purple/cyan)
    name: 'Xylophone Pentatonic',
    majorNotes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],   // C5 D5 E5 G5 A5 C6
    minorNotes: [523.25, 622.25, 698.46, 783.99, 932.33, 1046.5],   // C5 Eb5 F5 G5 Bb5 C6
    waveform: 'triangle',
    attack: 0.01,
    decay: 0.3,
    sustain: 0.05,
    release: 0.2,
    gain: 0.4,
    filterFreq: 4000,
  },
  {
    // Pairs with: Warm Sunset (orange/amber)
    name: 'Warm Marimba',
    majorNotes: [392.0, 440.0, 523.25, 587.33, 659.25, 783.99],     // G4 A4 C5 D5 E5 G5
    minorNotes: [392.0, 466.16, 523.25, 587.33, 698.46, 783.99],    // G4 Bb4 C5 D5 F5 G5
    waveform: 'sine',
    attack: 0.02,
    decay: 0.4,
    sustain: 0.08,
    release: 0.3,
    gain: 0.35,
    filterFreq: 3000,
  },
  {
    // Pairs with: Ocean Deep (teal/cyan)
    name: 'Deep Bells',
    majorNotes: [329.63, 392.0, 440.0, 523.25, 659.25, 783.99],     // E4 G4 A4 C5 E5 G5
    minorNotes: [329.63, 392.0, 466.16, 523.25, 622.25, 783.99],    // E4 G4 Bb4 C5 Eb5 G5
    waveform: 'sine',
    attack: 0.005,
    decay: 0.5,
    sustain: 0.1,
    release: 0.4,
    gain: 0.3,
    filterFreq: 2500,
  },
  {
    // Pairs with: Neon Night (dark/hot pink)
    name: 'Synth Pulse',
    majorNotes: [659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51],  // E5 G5 A5 C6 D6 E6
    minorNotes: [659.25, 783.99, 932.33, 1046.5, 1174.66, 1318.51], // E5 G5 Bb5 C6 D6 E6
    waveform: 'square',
    attack: 0.005,
    decay: 0.15,
    sustain: 0.15,
    release: 0.1,
    gain: 0.2,
    filterFreq: 3500,
  },
  {
    // Pairs with: Forest (green/olive)
    name: 'Wood Chime',
    majorNotes: [440.0, 523.25, 587.33, 659.25, 783.99, 880.0],     // A4 C5 D5 E5 G5 A5
    minorNotes: [440.0, 523.25, 587.33, 622.25, 783.99, 880.0],     // A4 C5 D5 Eb5 G5 A5
    waveform: 'triangle',
    attack: 0.015,
    decay: 0.35,
    sustain: 0.03,
    release: 0.25,
    gain: 0.35,
    filterFreq: 3200,
  },
  {
    // Pairs with: Candy Pop (pink/orchid)
    name: 'Music Box',
    majorNotes: [783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98], // G5 A5 C6 D6 E6 G6
    minorNotes: [783.99, 932.33, 1046.5, 1174.66, 1396.91, 1567.98],// G5 Bb5 C6 D6 F6 G6
    waveform: 'sine',
    attack: 0.005,
    decay: 0.2,
    sustain: 0.02,
    release: 0.15,
    gain: 0.25,
    filterFreq: 5000,
  },
  {
    // Pairs with: Monochrome (grayscale)
    name: 'Muted Keys',
    majorNotes: [261.63, 329.63, 392.0, 440.0, 523.25, 659.25],     // C4 E4 G4 A4 C5 E5
    minorNotes: [261.63, 311.13, 392.0, 440.0, 523.25, 622.25],     // C4 Eb4 G4 A4 C5 Eb5
    waveform: 'triangle',
    attack: 0.03,
    decay: 0.5,
    sustain: 0.02,
    release: 0.4,
    gain: 0.25,
    filterFreq: 2000,
  },
]

export const DEFAULT_SOUND_THEME: SoundTheme = SOUND_THEMES[0]

export function getSoundTheme(schemeIndex: number): SoundTheme {
  return SOUND_THEMES[schemeIndex % SOUND_THEMES.length]
}
