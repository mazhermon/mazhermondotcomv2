import type { DustSettings } from '@/components/shared/DustControls'

/* The dotty face was tuned on a desktop, where the face is about 700px wide.
 * On a smaller face, use fewer and smaller dots so it looks the same (the
 * dots cover the same share of the face), just scaled down. Dot count
 * follows the face's width; dot area follows the count, so the radius
 * follows its square root. */
export const DESKTOP_DUST: DustSettings = { count: 10500, radius: 1.8 }
const DESKTOP_FACE_PX = 700
const MIN_COUNT = 3000

export function dustForWidth(facePx: number): DustSettings {
  const scale = Math.min(1, Math.max(0, facePx) / DESKTOP_FACE_PX)
  if (scale >= 1) return DESKTOP_DUST
  return {
    count: Math.max(
      MIN_COUNT,
      Math.round((DESKTOP_DUST.count * scale) / 100) * 100,
    ),
    radius: Math.round(DESKTOP_DUST.radius * Math.sqrt(scale) * 10) / 10,
  }
}
