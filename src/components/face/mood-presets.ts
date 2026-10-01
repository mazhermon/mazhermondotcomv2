type MoodPreset = { colourIndex: number; soundIndex: number }

// Indices reference COLOUR_SCHEMES and SOUND_THEMES (6 entries each since
// the green Meadow scheme was removed).
//   0 Coastal    / Coastal Xylophone
//   1 Industrial / Industrial Forge
//   2 Harbour    / Harbour Bells
//   3 Retro Pop  / Retro 8-bit
//   4 Dusk       / Evening Keys
//   5 Terra      / Warm Keys
// Note: happy and sad define their own voice in use-face-audio (MOOD_EFFECTS),
// so their soundIndex no longer affects timbre; grumpy/thinking still use it.
export const MOOD_PRESETS: Record<'grumpy' | 'happy' | 'sad' | 'thinking', MoodPreset> = {
  grumpy:   { colourIndex: 1, soundIndex: 1 }, // Industrial / Industrial Forge
  happy:    { colourIndex: 4, soundIndex: 5 }, // Dusk / Warm Keys
  sad:      { colourIndex: 3, soundIndex: 4 }, // Retro Pop / Evening Keys
  thinking: { colourIndex: 5, soundIndex: 2 }, // Terra / Harbour Bells
}
