/* Helpers for clicking the code figure's dots. The dots are small and always
 * moving, so a click breaks the nearest dot within a generous radius on
 * screen, not only one hit exactly. */

export interface ScreenPoint {
  x: number
  y: number
}

/** Index of the point nearest (x, y) within `radius` px, or -1. */
export function nearestWithin(
  points: readonly ScreenPoint[],
  x: number,
  y: number,
  radius: number,
): number {
  let best = -1
  let bestD2 = radius * radius
  for (let i = 0; i < points.length; i++) {
    const dx = points[i].x - x
    const dy = points[i].y - y
    const d2 = dx * dx + dy * dy
    if (d2 <= bestD2) {
      best = i
      bestD2 = d2
    }
  }
  return best
}

/** How close a click must land: at least 40px, more on a big canvas. */
export function hitRadius(canvasWidth: number): number {
  return Math.max(40, canvasWidth * 0.05)
}

/** Pieces a broken dot splits into: usually 2–3, and about one break in
 *  four bursts into 6–8. `rand` is Math.random, passed in for tests. */
export function piecesForBreak(rand: () => number = Math.random): number {
  if (rand() < 0.25) return 6 + Math.floor(rand() * 3)
  return 2 + Math.floor(rand() * 2)
}
