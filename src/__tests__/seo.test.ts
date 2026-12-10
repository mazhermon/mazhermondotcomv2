import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import nextConfig from '../../next.config'

const LAUNCH_ROUTES = ['/', '/code', '/music', '/mazmatics', '/drawing']

describe('robots.txt', () => {
  const r = robots()
  const rules = Array.isArray(r.rules) ? r.rules : [r.rules]

  it('allows every crawler and points at the sitemap', () => {
    expect(rules).toContainEqual({ userAgent: '*', allow: '/' })
    expect(r.sitemap).toBe('https://mazhermon.com/sitemap.xml')
  })

  it('names the AI search and answer crawlers explicitly', () => {
    const named = rules.flatMap((rule) =>
      Array.isArray(rule.userAgent) ? rule.userAgent : [],
    )
    for (const bot of [
      'GPTBot',
      'OAI-SearchBot',
      'ClaudeBot',
      'Claude-SearchBot',
      'PerplexityBot',
      'Google-Extended',
    ]) {
      expect(named).toContain(bot)
    }
  })

  it('disallows nothing and has no Yandex-only Host line', () => {
    for (const rule of rules) expect(rule).not.toHaveProperty('disallow')
    expect(r).not.toHaveProperty('host')
  })
})

describe('sitemap.xml', () => {
  const entries = sitemap()

  it('lists exactly the public launch routes on the canonical origin', () => {
    const paths = entries.map((e) => new URL(e.url).pathname)
    expect(paths.sort()).toEqual([...LAUNCH_ROUTES].sort())
    for (const e of entries)
      expect(new URL(e.url).origin).toBe('https://mazhermon.com')
  })

  it('gives every route a valid lastModified and no ignored hints', () => {
    for (const e of entries) {
      expect(Number.isNaN(new Date(e.lastModified as string).getTime())).toBe(
        false,
      )
      expect(e).not.toHaveProperty('changeFrequency')
      expect(e).not.toHaveProperty('priority')
    }
  })
})

describe('hosts other than mazhermon.com', () => {
  it('are kept out of search', async () => {
    const rules = await nextConfig.headers!()
    const noindex = rules.find((r) =>
      r.headers.some((h) => h.key === 'X-Robots-Tag' && h.value === 'noindex'),
    )
    expect(noindex?.missing).toEqual([{ type: 'host', value: 'mazhermon.com' }])
  })
})
