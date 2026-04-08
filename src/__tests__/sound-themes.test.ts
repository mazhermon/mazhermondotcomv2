import { describe, it, expect } from 'vitest'
import { SOUND_THEMES, getSoundTheme } from '@/components/face/sound-themes'

describe('SOUND_THEMES', () => {
  it('has exactly 7 themes matching the 7 colour schemes', () => {
    expect(SOUND_THEMES).toHaveLength(7)
  })

  it('every theme has majorNotes and minorNotes arrays with positive frequencies', () => {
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

  it('first theme is Xylophone Pentatonic', () => {
    expect(SOUND_THEMES[0].name).toBe('Xylophone Pentatonic')
  })

  it('each theme has a unique name', () => {
    const names = SOUND_THEMES.map((t) => t.name)
    expect(new Set(names).size).toBe(names.length)
  })
})

describe('getSoundTheme', () => {
  it('returns theme at the given index', () => {
    expect(getSoundTheme(0).name).toBe('Xylophone Pentatonic')
    expect(getSoundTheme(3).name).toBe('Synth Pulse')
  })

  it('wraps around when index exceeds theme count', () => {
    expect(getSoundTheme(7).name).toBe('Xylophone Pentatonic')
    expect(getSoundTheme(10).name).toBe('Synth Pulse')
  })
})
