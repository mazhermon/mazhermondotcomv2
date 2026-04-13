type MoodPreset = { colourIndex: number; soundIndex: number }

export const MOOD_PRESETS: Record<'grumpy' | 'happy' | 'sad' | 'thinking', MoodPreset> = {
  grumpy:   { colourIndex: 2, soundIndex: 1 },
  happy:    { colourIndex: 5, soundIndex: 6 },
  sad:      { colourIndex: 4, soundIndex: 2 },
  thinking: { colourIndex: 6, soundIndex: 5 },
}
