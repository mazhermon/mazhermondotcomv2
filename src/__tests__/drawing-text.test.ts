import { describe, expect, it } from 'vitest'
import { drawingText } from '@/lib/drawing-text'

describe('drawingText', () => {
  it('numbers maz-hermon-sketch files', () => {
    expect(
      drawingText('/img/drawing-table/large/maz-hermon-sketch-07.webp'),
    ).toEqual({
      caption: 'Sketch 07',
      alt: 'Magenta ink-blot creature with long wavy tentacles, by Maz Hermon',
    })
  })

  it('falls back to a generic alt for an unlisted sketch number', () => {
    expect(drawingText('maz-hermon-sketch-99.webp').alt).toBe(
      'Sketch of an imaginary character, by Maz Hermon',
    )
  })

  it('treats camera and UUID names as untitled', () => {
    for (const f of [
      'IMG_0154.webp',
      'IMG_0010-2.webp',
      '10AAAD75-F196-4763-AD69-E133A83A67D9.webp',
    ]) {
      expect(drawingText(f)).toEqual({
        caption: '',
        alt: 'Drawing by Maz Hermon',
      })
    }
  })

  it('uses a hand-written filename as the title', () => {
    expect(drawingText('beach-bones.webp')).toEqual({
      caption: 'beach bones',
      alt: 'beach bones, a drawing by Maz Hermon',
    })
  })
})
