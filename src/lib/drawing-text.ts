/* Caption + alt text for a drawing, derived from its filename.
 *
 *  - `maz-hermon-sketch-07.webp` → "Sketch 07" / its entry in SKETCH_ALT
 *  - Camera / export UUID names are machine noise, so they're untitled.
 *  - Anything else is treated as a hand-written title: `beach-bones.webp`
 *    → "beach bones". */

/** Per-sketch alt text, written from looking at each drawing. Keyed by the
 *  sketch number in the filename. Anything missing falls back to a generic
 *  description. */
const SKETCH_ALT: Record<number, string> = {
  1: 'Pencil sketch of a horned, bearded giant with a plaited beard, raising a fist',
  2: 'Small teal ink-blot creature with branching antlers, on watercolour paper',
  3: 'Coloured-pencil drawing of a bearded hiker in a hat and green jumper, sitting cross-legged with a red backpack',
  4: 'Ink drawing of an adventurer in a wide-brimmed hat, kneeling and gripping a staff, with a sword at her hip',
  5: 'Watercolour of a lanky lilac creature carrying a patterned bag, against a pale blue wash',
  6: 'Bold ink drawing of a smiling kid with a huge curly hairdo',
  7: 'Magenta ink-blot creature with long wavy tentacles',
  8: 'Drawing of a red-haired figure in a striped top, high-stepping across the page',
  9: 'Ink drawing of two adventurers in wide-brimmed hats, one deep in thought',
  10: 'Ink comic panel of a cheering figure under a crescent moon and star, captioned "Got that free time!"',
  11: 'Collage of a fox with a cut-out meerkat face, cuddling polar bear cubs',
  12: 'Pencil page of kids playing instruments, including a trombone and a tuba',
  13: 'Ink panel of two kids banging pots with wooden spoons while a grumpy adult tries to sleep',
  14: 'Pencil sketch of a startled curly-haired kid in a patterned jumper, arms crossed',
  15: 'Ink drawing of a long-bearded old skater in a band T-shirt, leaning on a skateboard',
  16: 'Watercolour of a big grey creature stomping through a small pink town',
}

const IMG_EXT = /\.(png|jpe?g|webp|svg)$/i
const SKETCH_RE = /^maz-hermon-sketch-(\d+)$/i
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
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
      alt: `${SKETCH_ALT[Number(sketch[1])] ?? 'Sketch of an imaginary character'}, by Maz Hermon`,
    }
  }

  if (UUID_RE.test(base) || CAMERA_RE.test(base)) {
    return { caption: '', alt: 'Drawing by Maz Hermon' }
  }

  const title = base.replace(/[-_]+/g, ' ').trim()
  return { caption: title, alt: `${title}, a drawing by Maz Hermon` }
}
