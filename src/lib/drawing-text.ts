/* Caption + alt text for a drawing, derived from its filename.
 *
 *  - `maz-hermon-sketch-07.webp` → "Sketch 07" / "Sketch of an imaginary
 *    character by Maz Hermon (no. 7)"
 *  - Camera / export UUID names are machine noise, so they're untitled.
 *  - Anything else is treated as a hand-written title: `beach-bones.webp`
 *    → "beach bones". */

const IMG_EXT = /\.(png|jpe?g|webp|svg)$/i
const SKETCH_RE = /^maz-hermon-sketch-(\d+)$/i
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const CAMERA_RE = /^(img|dsc|photo|screenshot|image)[-_ ]?\d+([- ]\d+)?$/i // incl. macOS dupes: 'IMG_0010 2'

export interface DrawingText {
  /** Visible caption; empty when the drawing is untitled. */
  caption: string
  /** Screen-reader description; always set. */
  alt: string
}

export function drawingText(fileOrSrc: string): DrawingText {
  const base = (fileOrSrc.split('/').pop() ?? '').replace(IMG_EXT, '')

  const sketch = SKETCH_RE.exec(base)
  if (sketch) {
    return {
      caption: `Sketch ${sketch[1]}`,
      alt: `Sketch of an imaginary character by Maz Hermon (no. ${Number(sketch[1])})`,
    }
  }

  if (UUID_RE.test(base) || CAMERA_RE.test(base)) {
    return { caption: '', alt: 'Drawing by Maz Hermon' }
  }

  const title = base.replace(/[-_]+/g, ' ').trim()
  return { caption: title, alt: `${title}, a drawing by Maz Hermon` }
}
