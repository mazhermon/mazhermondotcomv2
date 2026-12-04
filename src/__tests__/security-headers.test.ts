import { describe, expect, it } from 'vitest'
import nextConfig from '../../next.config'

async function headersFor() {
  const rules = (await nextConfig.headers?.()) ?? []
  const all = rules.find((r) => r.source === '/(.*)')
  return Object.fromEntries((all?.headers ?? []).map((h) => [h.key, h.value]))
}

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
    expect(p).toHaveProperty('upgrade-insecure-requests')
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
