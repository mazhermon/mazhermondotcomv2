import { describe, it, expect } from 'vitest'
import { MOODS } from '@/lib/types'

describe('MOODS', () => {
  it('contains exactly 4 moods', () => {
    expect(MOODS).toHaveLength(4)
  })

  it('starts with happy', () => {
    expect(MOODS[0]).toBe('happy')
  })

  it('contains all expected moods', () => {
    expect(MOODS).toEqual(['happy', 'sad', 'grumpy', 'thinking'])
  })
})
