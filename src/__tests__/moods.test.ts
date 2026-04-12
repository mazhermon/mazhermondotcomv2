import { describe, it, expect } from 'vitest'
import { getNextMood, MOOD_TRANSFORMS } from '@/components/face/moods'
import type { Mood } from '@/lib/types'

describe('getNextMood', () => {
  it('cycles happy → sad', () => {
    expect(getNextMood('happy')).toBe('sad')
  })

  it('cycles sad → thoughtful', () => {
    expect(getNextMood('sad')).toBe('thoughtful')
  })

  it('cycles thoughtful → grumpy', () => {
    expect(getNextMood('thoughtful')).toBe('grumpy')
  })

  it('cycles grumpy → thinking', () => {
    expect(getNextMood('grumpy')).toBe('thinking')
  })

  it('cycles thinking → happy', () => {
    expect(getNextMood('thinking')).toBe('happy')
  })
})

describe('MOOD_TRANSFORMS', () => {
  it('has an entry for every mood', () => {
    const moods: Mood[] = ['happy', 'sad', 'thoughtful', 'grumpy', 'thinking']
    for (const mood of moods) {
      expect(MOOD_TRANSFORMS[mood]).toBeDefined()
    }
  })

  it('each entry has brows and mouth transforms', () => {
    for (const transforms of Object.values(MOOD_TRANSFORMS)) {
      expect(transforms).toHaveProperty('brows')
      expect(transforms).toHaveProperty('mouth')
    }
  })

  it('each brows entry has browGroupTranslateY', () => {
    for (const transforms of Object.values(MOOD_TRANSFORMS)) {
      expect(typeof transforms.brows.browGroupTranslateY).toBe('number')
    }
  })

  it('grumpy browGroupTranslateY is 15', () => {
    expect(MOOD_TRANSFORMS.grumpy.brows.browGroupTranslateY).toBe(15)
  })

  it('thinking browGroupTranslateY is -10', () => {
    expect(MOOD_TRANSFORMS.thinking.brows.browGroupTranslateY).toBe(-10)
  })
})
