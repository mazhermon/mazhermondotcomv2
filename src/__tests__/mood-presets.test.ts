import { describe, it, expect } from 'vitest'
import { MOOD_PRESETS } from '@/components/face/mood-presets'

describe('MOOD_PRESETS', () => {
  it('grumpy maps to Industrial colour (2) and Meadow Mbira sound (1)', () => {
    expect(MOOD_PRESETS.grumpy).toEqual({ colourIndex: 2, soundIndex: 1 })
  })

  it('happy maps to Dusk colour (5) and Warm Keys sound (6)', () => {
    expect(MOOD_PRESETS.happy).toEqual({ colourIndex: 5, soundIndex: 6 })
  })

  it('sad maps to Retro Pop colour (4) and Industrial Forge sound (2)', () => {
    expect(MOOD_PRESETS.sad).toEqual({ colourIndex: 4, soundIndex: 2 })
  })

  it('thinking maps to Terra colour (6) and Evening Keys sound (5)', () => {
    expect(MOOD_PRESETS.thinking).toEqual({ colourIndex: 6, soundIndex: 5 })
  })
})
