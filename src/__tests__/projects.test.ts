import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { spotlightCodeProjects } from '@/lib/projects'

describe('code spotlights', () => {
  const spotlights = spotlightCodeProjects()

  it('includes HitMe and 9cups', () => {
    expect(spotlights.map((p) => p.id)).toEqual(
      expect.arrayContaining(['hitme', '9cups-site']),
    )
  })

  it.each(spotlights.map((p) => [p.title, p] as const))(
    '%s has a screenshot on disk, alt text, highlights and a live link',
    (_title, project) => {
      const spotlight = project.spotlight!
      const file = path.join(process.cwd(), 'public', spotlight.image.src)
      expect(existsSync(file)).toBe(true)
      expect(spotlight.image.alt.length).toBeGreaterThan(20)
      expect(spotlight.highlights.length).toBeGreaterThanOrEqual(3)
      expect(project.liveUrl).toMatch(/^https:\/\//)
    },
  )
})
