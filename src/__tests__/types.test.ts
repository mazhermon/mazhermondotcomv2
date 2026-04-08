import { describe, it, expect } from 'vitest'
import { MOODS } from '@/lib/types'

describe('MOODS', () => {
  it('contains exactly 5 moods', () => {
    expect(MOODS).toHaveLength(5)
  })

  it('starts with happy', () => {
    expect(MOODS[0]).toBe('happy')
  })

  it('contains all expected moods', () => {
    expect(MOODS).toEqual([
      'happy',
      'sad',
      'thoughtful',
      'grumpy',
      'thinking',
    ])
  })
})
