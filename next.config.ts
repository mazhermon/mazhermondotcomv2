import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'
// Set on Vercel builds. Safari applies upgrade-insecure-requests to
// http://localhost too, which breaks `next start` locally, so that
// directive is only sent where the site is served over HTTPS.
const onVercel = Boolean(process.env.VERCEL)

/**
 * Content Security Policy.
 *
 * Every launch route is statically prerendered, so a per-request nonce
 * (which forces dynamic rendering) isn't worth it. Next's inline bootstrap
 * scripts and React's inline styles need 'unsafe-inline'; everything else
 * is locked to this origin, plus the two music players we embed.
 * See node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://vercel.live`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self' data:",
  "connect-src 'self' https://vercel.live",
  // SoundCloud + Bandcamp players; vercel.live is the preview toolbar.
  'frame-src https://w.soundcloud.com https://bandcamp.com https://vercel.live',
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(onVercel ? ['upgrade-insecure-requests'] : []),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Permissions-Policy',
    // The site uses none of these. Autoplay stays allowed for the players.
    value:
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/(.*)', headers: securityHeaders },
      // Keep every other host (the *.vercel.app aliases and previews) out of
      // search, so only mazhermon.com gets indexed. The canonical tags already
      // point there; this is the stronger signal.
      {
        source: '/(.*)',
        missing: [{ type: 'host', value: 'mazhermon.com' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
    ]
  },
  async redirects() {
    // The previous mazhermon.com had a /posts/ blog stub; send old links home.
    return [{ source: '/posts/:path*', destination: '/', permanent: true }]
  },
}

export default nextConfig
