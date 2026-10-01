/* Dust views (dotty = 2D canvas, spacey = 3D/three.js) are code-split and
 * also rasterise the face SVG into particle targets on first mount — both
 * cost a noticeable beat on click. These loaders are shared with the
 * next/dynamic imports in Home (same specifier → same chunk), so calling
 * them ahead of time warms exactly what the click will need. */

export const loadParticles2D = () => import('./FaceParticles2D')
export const loadParticles3D = () => import('./FaceParticles3D')

export type DustView = 'particles2d' | 'particles3d'

/** Raster size both particle components use by default. */
const RASTER_SIZE = 720

function nextIdle(): Promise<void> {
  return new Promise((resolve) => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => resolve(), { timeout: 1000 })
    } else {
      setTimeout(resolve, 50)
    }
  })
}

/** Memoise a fire-once async step; a failure clears it so it can retry. */
function once(fn: () => Promise<unknown>): () => Promise<unknown> {
  let p: Promise<unknown> | null = null
  return () => {
    if (!p) {
      p = fn().catch(() => {
        p = null
      })
    }
    return p
  }
}

const codeLoaders: Record<DustView, () => Promise<unknown>> = {
  particles2d: once(loadParticles2D),
  particles3d: once(loadParticles3D),
}

/* Drawing the SVG face to a canvas + reading it back can cost 0.1–1s of
 * main thread on slower devices, so it's kept out of the page-idle path
 * and only runs once the visitor shows intent. */
const warmRaster = once(() =>
  nextIdle()
    .then(() => import('./rasterize-face'))
    // count is irrelevant here — this only fills the per-size pixel cache.
    .then((m) => m.rasteriseFaceTargets({ size: RASTER_SIZE, count: 1 })),
)

/** Cheap: fetch + evaluate a dust view's code only. */
export function preloadDustCode(view: DustView): Promise<unknown> {
  return codeLoaders[view]()
}

/** Everything the click will need: the view's code and the face raster. */
export function preloadDust(view: DustView): Promise<unknown> {
  return Promise.all([codeLoaders[view](), warmRaster()])
}
