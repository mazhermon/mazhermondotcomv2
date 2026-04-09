import type { SoundTheme } from '@/lib/types'

// Each theme is paired 1:1 with a colour scheme by index.
// Waveform spread: triangle (1,6), sine (3,7), sawtooth (2,4), square (5)
// Register spread: low (2,6), mid (3,4,7), high (1,5)

export const SOUND_THEMES: SoundTheme[] = [
  {
    // Pairs with: Coastal (navy/teal/coral)
    // Bright xylophone — triangle, upper register, C major pentatonic
    name: 'Coastal Xylophone',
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
    // Pairs with: Meadow (forest/olive/yellow)
    // Buzzy mbira — sawtooth, low register, G pentatonic (7 notes, distinct key)
    name: 'Meadow Mbira',
    majorNotes: [196.0, 220.0, 246.94, 293.66, 329.63, 369.99, 392.0],  // G3 A3 B3 D4 E4 F#4 G4
    minorNotes: [196.0, 220.0, 233.08, 293.66, 349.23, 369.99, 392.0],  // G3 A3 Bb3 D4 F4 F#4 G4
    waveform: 'sawtooth',
    attack: 0.005,
    decay: 0.25,
    sustain: 0.06,
    release: 0.3,
    gain: 0.22,
    filterFreq: 1800,
  },
  {
    // Pairs with: Industrial (charcoal/slate/amber)
    // Metallic resonator — sawtooth, wide-interval quartal spread, A pentatonic
    name: 'Industrial Forge',
    majorNotes: [220.0, 293.66, 440.0, 659.25, 880.0],              // A3 D4 A4 E5 A5 (5ths & octaves)
    minorNotes: [220.0, 261.63, 329.63, 440.0, 659.25],             // A3 C4 E4 A4 E5 (A minor spread)
    waveform: 'sawtooth',
    attack: 0.003,
    decay: 0.18,
    sustain: 0.12,
    release: 0.15,
    gain: 0.18,
    filterFreq: 1500,
  },
  {
    // Pairs with: Harbour (purple-grey/blue/cream)
    // Pure sine bells — F major scale, 7 notes, dreamy mid register
    name: 'Harbour Bells',
    majorNotes: [349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 698.46], // F4 G4 A4 Bb4 C5 D5 F5
    minorNotes: [349.23, 392.0, 415.3, 466.16, 523.25, 587.33, 698.46], // F4 G4 Ab4 Bb4 C5 D5 F5
    waveform: 'sine',
    attack: 0.02,
    decay: 0.6,
    sustain: 0.1,
    release: 0.5,
    gain: 0.3,
  },
  {
    // Pairs with: Retro Pop (coral/teal/cyan)
    // 8-bit square — E pentatonic, high register, short punchy envelope
    name: 'Retro 8-bit',
    majorNotes: [659.25, 739.99, 880.0, 987.77, 1174.66],           // E5 F#5 A5 B5 D6
    minorNotes: [659.25, 783.99, 880.0, 987.77, 1174.66],           // E5 G5 A5 B5 D6
    waveform: 'square',
    attack: 0.002,
    decay: 0.12,
    sustain: 0.18,
    release: 0.08,
    gain: 0.15,
  },
  {
    // Pairs with: Dusk (dark navy/salmon)
    // Soft evening piano — triangle, Bb pentatonic, mid-low register
    name: 'Evening Keys',
    majorNotes: [233.08, 261.63, 293.66, 349.23, 392.0, 466.16],    // Bb3 C4 D4 F4 G4 Bb4
    minorNotes: [233.08, 277.18, 311.13, 349.23, 415.3, 466.16],    // Bb3 Db4 Eb4 F4 Ab4 Bb4
    waveform: 'triangle',
    attack: 0.03,
    decay: 0.5,
    sustain: 0.04,
    release: 0.45,
    gain: 0.28,
    filterFreq: 1800,
  },
  {
    // Pairs with: Terra (seafoam/rosy/red)
    // Warm sine — D pentatonic, mid register, smooth attack
    name: 'Warm Keys',
    majorNotes: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33],    // D4 E4 F#4 A4 B4 D5
    minorNotes: [293.66, 329.63, 349.23, 440.0, 523.25, 587.33],    // D4 E4 F4 A4 C5 D5
    waveform: 'sine',
    attack: 0.02,
    decay: 0.4,
    sustain: 0.06,
    release: 0.35,
    gain: 0.32,
    filterFreq: 2500,
  },
]

export function getSoundTheme(schemeIndex: number): SoundTheme {
  return SOUND_THEMES[schemeIndex % SOUND_THEMES.length]
}
