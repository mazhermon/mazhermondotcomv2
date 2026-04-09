export type FaceRegion = 'cheek' | 'eye' | 'mouth'

export type Mood = 'happy' | 'sad' | 'thoughtful' | 'grumpy' | 'thinking'

export const MOODS: Mood[] = [
  'happy',
  'sad',
  'thoughtful',
  'grumpy',
  'thinking',
]

export interface ColourScheme {
  name: string
  skin: string
  shirt: string
  shadow: [string, string, string]
  dark: [string, string]
  highlight: [string, string]
  feature: string
  background: string
}

export interface SoundTheme {
  name: string
  majorNotes: number[]
  minorNotes: number[]
  waveform: OscillatorType
  attack: number
  decay: number
  sustain: number
  release: number
  gain: number
  filterFreq?: number
}
