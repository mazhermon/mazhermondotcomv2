import { describe, it, expect } from 'vitest'
import { MOOD_PRESETS } from '@/components/face/mood-presets'

describe('MOOD_PRESETS', () => {
  it('grumpy maps to Industrial colour (1) and Industrial Forge sound (1)', () => {
    expect(MOOD_PRESETS.grumpy).toEqual({ colourIndex: 1, soundIndex: 1 })
  })

  it('happy maps to Dusk colour (4) and Warm Keys sound (5)', () => {
    expect(MOOD_PRESETS.happy).toEqual({ colourIndex: 4, soundIndex: 5 })
  })

  it('sad maps to Retro Pop colour (3) and Evening Keys sound (4)', () => {
    expect(MOOD_PRESETS.sad).toEqual({ colourIndex: 3, soundIndex: 4 })
  })

  it('thinking maps to Terra colour (5) and Harbour Bells sound (2)', () => {
    expect(MOOD_PRESETS.thinking).toEqual({ colourIndex: 5, soundIndex: 2 })
  })
})
