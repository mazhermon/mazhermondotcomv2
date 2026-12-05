import { afterEach, describe, expect, it, vi } from 'vitest'
import nextConfig from '../../next.config'

async function headersFor(config = nextConfig) {
  const rules = (await config.headers?.()) ?? []
  const all = rules.find((r) => r.source === '/(.*)')
  return Object.fromEntries((all?.headers ?? []).map((h) => [h.key, h.value]))
}

async function loadConfig(env: Record<string, string>) {
  vi.resetModules()
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v)
  return (await import('../../next.config')).default
}

afterEach(() => vi.unstubAllEnvs())

function csp(value: string) {
  return Object.fromEntries(
    value.split(';').map((d) => {
      const [name, ...sources] = d.trim().split(/\s+/)
      return [name, sources]
    }),
  )
}

describe('security headers', () => {
  it('applies to every route and hides X-Powered-By', async () => {
    expect(nextConfig.poweredByHeader).toBe(false)
    expect(Object.keys(await headersFor()).length).toBeGreaterThan(0)
  })

  it('sets the standard hardening headers', async () => {
    const h = await headersFor()
    expect(h['X-Content-Type-Options']).toBe('nosniff')
    expect(h['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
    expect(h['X-Frame-Options']).toBe('DENY')
    expect(h['Cross-Origin-Opener-Policy']).toBe('same-origin')
    expect(h['Permissions-Policy']).toMatch(/camera=\(\).*microphone=\(\)/)
  })

  it('locks the CSP down to this origin', async () => {
    const p = csp((await headersFor())['Content-Security-Policy'])
    expect(p['default-src']).toEqual(["'self'"])
    expect(p['object-src']).toEqual(["'none'"])
    expect(p['frame-ancestors']).toEqual(["'none'"])
    expect(p['base-uri']).toEqual(["'self'"])
  })

  it('upgrades insecure requests on Vercel only (Safari applies it to localhost)', async () => {
    const onVercel = csp(
      (await headersFor(await loadConfig({ VERCEL: '1' })))[
        'Content-Security-Policy'
      ],
    )
    expect(onVercel).toHaveProperty('upgrade-insecure-requests')
    const local = csp(
      (await headersFor(await loadConfig({ VERCEL: '' })))[
        'Content-Security-Policy'
      ],
    )
    expect(local).not.toHaveProperty('upgrade-insecure-requests')
  })

  it('only allows the two music players to be framed', async () => {
    const p = csp((await headersFor())['Content-Security-Policy'])
    expect(p['frame-src']).toEqual(
      expect.arrayContaining([
        'https://w.soundcloud.com',
        'https://bandcamp.com',
      ]),
    )
    expect(p['frame-src']).not.toContain('*')
  })

  it("never allows 'unsafe-eval' outside development", async () => {
    const p = csp((await headersFor())['Content-Security-Policy'])
    expect(p['script-src']).not.toContain("'unsafe-eval'")
  })
})

describe('redirects', () => {
  it("sends the old site's /posts/ links home permanently", async () => {
    const rules = (await nextConfig.redirects?.()) ?? []
    expect(rules).toContainEqual({
      source: '/posts/:path*',
      destination: '/',
      permanent: true,
    })
  })
})
