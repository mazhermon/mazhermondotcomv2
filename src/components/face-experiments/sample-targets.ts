import {
  FACE_PUPILS,
  FACE_SHAPES,
  FACE_TRANSLATE_Y,
  FACE_VIEWBOX,
  type FaceShape,
} from './face-shapes'

export interface FaceTarget {
  x: number
  y: number
  tag: FaceShape['tag'] | 'pupil'
}

/**
 * Sample N points along an SVG path string by spinning up an offscreen
 * <svg> + <path>, then walking it via getPointAtLength().
 *
 * Returns points in the source viewBox space.
 */
function samplePath(d: string, count: number, tag: FaceShape['tag']): FaceTarget[] {
  if (typeof document === 'undefined') return []
  const svgNS = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(svgNS, 'svg')
  const path = document.createElementNS(svgNS, 'path')
  path.setAttribute('d', d)
  svg.appendChild(path)
  // The element has to be in the document for some browsers to compute
  // path geometry reliably. Detached + display:none is fine in modern
  // Chrome/FF/Safari but we attach just in case.
  svg.style.position = 'absolute'
  svg.style.width = '0'
  svg.style.height = '0'
  svg.style.opacity = '0'
  document.body.appendChild(svg)

  const pts: FaceTarget[] = []
  try {
    const total = path.getTotalLength()
    if (total > 0 && Number.isFinite(total)) {
      for (let i = 0; i < count; i++) {
        // Distribute samples evenly along the path. Adding a tiny
        // jitter keeps long straight segments from looking gridded.
        const t = ((i + 0.5) / count) * total
        const p = path.getPointAtLength(t)
        pts.push({ x: p.x, y: p.y + FACE_TRANSLATE_Y, tag })
      }
    }
  } catch {
    // Malformed path — silently skip.
  }
  svg.remove()
  return pts
}

export interface SampleOptions {
  /** Total target count to aim for. Each shape gets a slice proportional to density. */
  total: number
  /** Whether to include the two pupil disks (filled circles). */
  includePupils?: boolean
}

/**
 * Build the full set of face-particle target points.
 * Returns coordinates in the original viewBox; the caller is expected
 * to map into screen / world space.
 */
export function sampleFaceTargets({
  total,
  includePupils = true,
}: SampleOptions): FaceTarget[] {
  const totalDensity = FACE_SHAPES.reduce((s, sh) => s + sh.density, 0)
  const pts: FaceTarget[] = []
  for (const shape of FACE_SHAPES) {
    const share = Math.max(8, Math.round((shape.density / totalDensity) * total))
    pts.push(...samplePath(shape.d, share, shape.tag))
  }
  if (includePupils) {
    // Fill each pupil disk with concentric ring samples.
    for (const p of FACE_PUPILS) {
      const ringCount = 3
      for (let r = 1; r <= ringCount; r++) {
        const radius = (p.r * r) / ringCount
        const samples = Math.max(4, Math.round(2 * Math.PI * radius * 0.7))
        for (let i = 0; i < samples; i++) {
          const a = (i / samples) * Math.PI * 2
          pts.push({
            x: p.cx + Math.cos(a) * radius,
            y: p.cy + Math.sin(a) * radius,
            tag: 'pupil',
          })
        }
      }
    }
  }
  return pts
}

export const FACE_BOUNDS = FACE_VIEWBOX
