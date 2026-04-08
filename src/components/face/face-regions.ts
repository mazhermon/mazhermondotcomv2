import type { FaceRegion } from '@/lib/types'

const VALID_REGIONS: Set<string> = new Set(['cheek', 'eye', 'mouth'])

export function getRegionFromTarget(target: Element): FaceRegion | null {
  const regionEl = target.closest('[data-region]')
  if (!regionEl) return null

  const region = regionEl.getAttribute('data-region')
  if (!region || !VALID_REGIONS.has(region)) return null

  return region as FaceRegion
}
