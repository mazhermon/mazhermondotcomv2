import { FACE_VIEWBOX, INLINE_FACE_SVG } from './inline-face-svg'

export interface FacePixelTarget {
  /** Position in viewBox space (0..FACE_VIEWBOX.w / .h). */
  x: number
  y: number
  /** Linear-RGB colour read straight out of the rasterised face pixel. */
  rgb: [number, number, number]
}

interface RasteriseOptions {
  /** Pixel-grid size at which we rasterise the SVG. Larger = sharper, slower
   *  to sample but yields more candidate pixels. 480 looks great on most
   *  screens. */
  size?: number
  /** Number of target points to keep. We sample uniformly at random from
   *  the set of non-transparent pixels — that means dense filled shapes
   *  (head, hair) naturally get more particles than thin ones (brows). */
  count: number
}

let cache: { key: string; pixels: FacePixelTarget[] } | null = null

/**
 * Rasterise the inline face SVG to a hidden canvas and return up to `count`
 * particle target points sampled from the filled pixels. Each target
 * carries the exact RGB it had in the rasterised face, so the particles
 * naturally inherit per-region colour from the source artwork.
 *
 * Caches by `size` since the rasterisation is the slowest step.
 */
export async function rasteriseFaceTargets({
  size = 480,
  count,
}: RasteriseOptions): Promise<FacePixelTarget[]> {
  const cacheKey = String(size)
  if (cache && cache.key === cacheKey) {
    return resample(cache.pixels, count)
  }

  // Aspect-correct render size: fit the viewBox into a `size × size` square.
  const vbW = FACE_VIEWBOX.w
  const vbH = FACE_VIEWBOX.h
  const renderScale = size / Math.max(vbW, vbH)
  const w = Math.round(vbW * renderScale)
  const h = Math.round(vbH * renderScale)

  // Build a data URL from the SVG markup.
  const blob = new Blob([INLINE_FACE_SVG], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image()
    i.onload = () => resolve(i)
    i.onerror = (e) => reject(e)
    i.src = url
  })

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) {
    URL.revokeObjectURL(url)
    return []
  }
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0, w, h)
  URL.revokeObjectURL(url)

  const data = ctx.getImageData(0, 0, w, h).data

  // Collect every opaque-ish pixel. We skip near-transparent samples so
  // the anti-aliased outline halo doesn't dilute the fills.
  const opaque: FacePixelTarget[] = []
  // Map the canvas pixel grid back to viewBox space for downstream use.
  const inv = 1 / renderScale
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const idx = (py * w + px) * 4
      const a = data[idx + 3]
      if (a < 96) continue
      opaque.push({
        x: px * inv,
        y: py * inv,
        rgb: [data[idx] / 255, data[idx + 1] / 255, data[idx + 2] / 255],
      })
    }
  }

  // Pixels were collected row-by-row, so a stride sample picks every Nth
  // pixel along scanlines and produces visible horizontal stripes. Shuffle
  // the pool once so any later subsample is uniform across the face.
  shuffleInPlace(opaque)

  cache = { key: cacheKey, pixels: opaque }
  return resample(opaque, count)
}

function shuffleInPlace<T>(arr: T[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
}

/**
 * Pool was shuffled at construction time, so a stride sample is now a
 * proper uniform random sample across the face.
 */
function resample(pool: FacePixelTarget[], count: number): FacePixelTarget[] {
  if (pool.length <= count) return pool.slice()
  const stride = pool.length / count
  const offset = Math.random() * stride
  const out: FacePixelTarget[] = new Array(count)
  for (let i = 0; i < count; i++) {
    out[i] = pool[Math.min(pool.length - 1, Math.floor(offset + i * stride))]
  }
  return out
}

export { FACE_VIEWBOX }
