import { describe, expect, it } from 'vitest'
import {
  CODE_APPS,
  MUSIC_GROUPS,
  PERSON_ID,
  PROFILE_PAGE,
  SITE_GRAPH,
  SITE_URL,
  jsonLd,
} from '@/lib/structured-data'
import { ALIAS_ORDER } from '@/lib/music-aliases'
import { CODE_PROJECTS } from '@/lib/projects'

type Node = Record<string, unknown>
const graphOf = (doc: { '@graph': unknown[] }) => doc['@graph'] as Node[]

describe('site graph', () => {
  const [person, website] = graphOf(SITE_GRAPH)

  it('defines one Person with a stable @id on the canonical origin', () => {
    expect(SITE_URL).toBe('https://mazhermon.com')
    expect(person['@type']).toBe('Person')
    expect(person['@id']).toBe(PERSON_ID)
    expect(person.name).toBe('Maz Hermon')
  })

  it('links the Person to absolute https profile URLs with no duplicates', () => {
    const sameAs = person.sameAs as string[]
    expect(sameAs.length).toBeGreaterThan(3)
    expect(new Set(sameAs).size).toBe(sameAs.length)
    for (const url of sameAs) expect(new URL(url).protocol).toBe('https:')
  })

  it('publishes the WebSite under the same Person, in NZ English', () => {
    expect(website['@type']).toBe('WebSite')
    expect(website.publisher).toEqual({ '@id': PERSON_ID })
    expect(website.inLanguage).toBe('en-NZ')
  })
})

describe('page entities all point back to the one Person', () => {
  it('home is a ProfilePage about the Person', () => {
    expect(PROFILE_PAGE['@type']).toBe('ProfilePage')
    expect(PROFILE_PAGE.mainEntity).toEqual({ '@id': PERSON_ID })
  })

  it('has one MusicGroup per alias, each with the Person as member', () => {
    const groups = graphOf(MUSIC_GROUPS)
    expect(groups.map((g) => g.name)).toEqual([...ALIAS_ORDER])
    for (const g of groups) {
      expect(g['@type']).toBe('MusicGroup')
      expect(g.member).toEqual({ '@id': PERSON_ID })
    }
  })

  it('omits sameAs rather than emitting an empty list', () => {
    for (const g of graphOf(MUSIC_GROUPS)) {
      if ('sameAs' in g)
        expect((g.sameAs as string[]).length).toBeGreaterThan(0)
    }
  })

  it('lists every live code project as a WebApplication authored by the Person', () => {
    const apps = graphOf(CODE_APPS)
    const live = CODE_PROJECTS.filter((p) => p.liveUrl)
    expect(apps.map((a) => a.name)).toEqual(live.map((p) => p.title))
    for (const a of apps) {
      expect(a['@type']).toBe('WebApplication')
      expect(a.author).toEqual({ '@id': PERSON_ID })
      expect([
        'EducationalApplication',
        'MultimediaApplication',
        'WebApplication',
      ]).toContain(a.applicationCategory)
    }
  })
})

describe('jsonLd()', () => {
  it('escapes "<" so content can never close the script tag', () => {
    const out = jsonLd({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('<')
    expect(JSON.parse(out).name).toBe('</script><script>alert(1)</script>')
  })
})
