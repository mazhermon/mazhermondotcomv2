import { describe, it, expect } from 'vitest'
import {
  SOUND_THEMES,
  DEFAULT_SOUND_THEME,
} from '@/components/face/sound-themes'

describe('SOUND_THEMES', () => {
  it('contains at least one theme', () => {
    expect(SOUND_THEMES.length).toBeGreaterThanOrEqual(1)
  })

  it('every theme has valid notes (positive frequencies)', () => {
    for (const theme of SOUND_THEMES) {
      expect(theme.notes.length).toBeGreaterThanOrEqual(1)
      for (const note of theme.notes) {
        expect(note).toBeGreaterThan(0)
      }
    }
  })

  it('every theme has valid envelope values', () => {
    for (const theme of SOUND_THEMES) {
      expect(theme.attack).toBeGreaterThanOrEqual(0)
      expect(theme.decay).toBeGreaterThan(0)
      expect(theme.sustain).toBeGreaterThanOrEqual(0)
      expect(theme.sustain).toBeLessThanOrEqual(1)
      expect(theme.release).toBeGreaterThanOrEqual(0)
      expect(theme.gain).toBeGreaterThan(0)
      expect(theme.gain).toBeLessThanOrEqual(1)
    }
  })

  it('every theme has majorNotes and minorNotes arrays', () => {
    for (const theme of SOUND_THEMES) {
      expect(theme.majorNotes.length).toBeGreaterThanOrEqual(1)
      expect(theme.minorNotes.length).toBeGreaterThanOrEqual(1)
      for (const note of theme.majorNotes) {
        expect(note).toBeGreaterThan(0)
      }
      for (const note of theme.minorNotes) {
        expect(note).toBeGreaterThan(0)
      }
    }
  })

  it('has exactly 7 themes matching the 7 colour schemes', () => {
    expect(SOUND_THEMES).toHaveLength(7)
  })
})

describe('DEFAULT_SOUND_THEME', () => {
  it('is the Xylophone Pentatonic theme', () => {
    expect(DEFAULT_SOUND_THEME.name).toBe('Xylophone Pentatonic')
  })

  it('uses a pentatonic scale (6 notes)', () => {
    expect(DEFAULT_SOUND_THEME.notes).toHaveLength(6)
  })

  it('uses triangle waveform', () => {
    expect(DEFAULT_SOUND_THEME.waveform).toBe('triangle')
  })
})
