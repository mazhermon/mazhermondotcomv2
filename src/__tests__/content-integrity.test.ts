/* Guards on the hand-written content data: the kind of mistake that ships
 * silently (a typo'd alias, a missing cover file, a duplicate id). */
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  ALIAS_LINKS,
  ALIAS_ORDER,
  COVERS,
  aliasSlug,
} from '@/lib/music-aliases'
import {
  CODE_PROJECTS,
  MUSIC_PROJECTS,
  featuredCodeProject,
} from '@/lib/projects'

const PUBLIC = path.resolve(__dirname, '../../public')
const allLinks = (o: object) =>
  Object.values(o).filter((v): v is string => typeof v === 'string')

describe('aliasSlug()', () => {
  it('makes URL-fragment-safe slugs', () => {
    expect(aliasSlug('9cups')).toBe('9cups')
    expect(aliasSlug('Roy G and the BIVinators')).toBe(
      'roy-g-and-the-bivinators',
    )
    expect(aliasSlug('Western Dip')).toBe('western-dip')
  })

  it('gives every alias a unique slug', () => {
    const slugs = ALIAS_ORDER.map(aliasSlug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})

describe('music aliases', () => {
  it('only has links for known aliases, all absolute https', () => {
    for (const [alias, links] of Object.entries(ALIAS_LINKS)) {
      expect(ALIAS_ORDER).toContain(alias)
      for (const url of allLinks(links))
        expect(new URL(url).protocol).toBe('https:')
    }
  })

  it('every release is filed under a known alias', () => {
    for (const p of MUSIC_PROJECTS) expect(ALIAS_ORDER).toContain(p.alias)
  })

  it('every alias has at least one release on /music', () => {
    for (const alias of ALIAS_ORDER) {
      expect(MUSIC_PROJECTS.some((p) => p.alias === alias)).toBe(true)
    }
  })
})

describe('record crate covers', () => {
  it('each cover file exists in /public as webp', () => {
    for (const c of COVERS) {
      expect(
        fs.existsSync(path.join(PUBLIC, 'img/music/covers', `${c.file}.webp`)),
        c.file,
      ).toBe(true)
    }
  })

  it('has no duplicate covers and only known aliases', () => {
    expect(new Set(COVERS.map((c) => c.file)).size).toBe(COVERS.length)
    for (const c of COVERS) expect(ALIAS_ORDER).toContain(c.alias)
  })
})

describe('projects', () => {
  it('has unique ids across code and music', () => {
    const ids = [...CODE_PROJECTS, ...MUSIC_PROJECTS].map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('uses absolute https URLs for every outbound link', () => {
    for (const p of [...CODE_PROJECTS, ...MUSIC_PROJECTS]) {
      for (const [key, value] of Object.entries(p)) {
        if (/(Url|^href)$/.test(key) && typeof value === 'string') {
          expect(new URL(value).protocol, `${p.id}.${key}`).toBe('https:')
        }
      }
    }
  })

  it('features exactly one code project, and it is this site', () => {
    expect(CODE_PROJECTS.filter((p) => p.featured)).toHaveLength(1)
    expect(featuredCodeProject()?.id).toBe('mazhermon-portfolio')
  })

  it('lists HitMe first after the featured project', () => {
    const rest = CODE_PROJECTS.filter((p) => !p.featured)
    expect(rest[0].id).toBe('hitme')
  })

  it('every code project has a summary and a year', () => {
    for (const p of CODE_PROJECTS) {
      expect(p.summary.length, p.id).toBeGreaterThan(20)
      expect(p.year).toBeGreaterThan(2000)
    }
  })
})
