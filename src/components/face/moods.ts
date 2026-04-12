import { MOODS } from '@/lib/types'
import type { Mood } from '@/lib/types'

export function getNextMood(current: Mood): Mood {
  const index = MOODS.indexOf(current)
  return MOODS[(index + 1) % MOODS.length]
}

export interface MoodTransform {
  brows: {
    browGroupTranslateY: number
    left: { rotate: number; translateY: number }
    right: { rotate: number; translateY: number }
  }
  mouth: {
    scaleY: number
    translateY: number
    rotate: number
  }
  pupils: {
    translateX: number
    translateY: number
  }
}

export const MOOD_TRANSFORMS: Record<Mood, MoodTransform> = {
  happy: {
    brows: {
      browGroupTranslateY: 0,
      left: { rotate: 0, translateY: 0 },
      right: { rotate: 0, translateY: 0 },
    },
    mouth: { scaleY: 1, translateY: 0, rotate: 0 },
    pupils: { translateX: 0, translateY: 0 },
  },
  sad: {
    brows: {
      browGroupTranslateY: 0,
      left: { rotate: 10, translateY: 5 },
      right: { rotate: -10, translateY: 5 },
    },
    mouth: { scaleY: -0.6, translateY: 12, rotate: 0 },
    pupils: { translateX: 0, translateY: 3 },
  },
  thoughtful: {
    brows: {
      browGroupTranslateY: 0,
      left: { rotate: -12, translateY: -3 },
      right: { rotate: 5, translateY: 2 },
    },
    mouth: { scaleY: 0.3, translateY: 4, rotate: 5 },
    pupils: { translateX: -3, translateY: -2 },
  },
  grumpy: {
    brows: {
      browGroupTranslateY: 15,
      left: { rotate: 25, translateY: 0 },
      right: { rotate: -25, translateY: 0 },
    },
    mouth: { scaleY: -0.4, translateY: 8, rotate: 0 },
    pupils: { translateX: 0, translateY: 2 },
  },
  thinking: {
    brows: {
      browGroupTranslateY: -10,
      left: { rotate: 0, translateY: 0 },
      right: { rotate: 0, translateY: 0 },
    },
    mouth: { scaleY: 0.2, translateY: 2, rotate: -3 },
    pupils: { translateX: 3, translateY: -3 },
  },
}
