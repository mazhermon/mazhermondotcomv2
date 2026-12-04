import type { MetadataRoute } from 'next'

const SITE_URL = 'https://mazhermon.com'

/** AI search and answer engines, named explicitly so the policy is clear:
 *  this is a portfolio, and being cited is the point. */
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
]

/**
 * Allow all crawlers and point them at the sitemap. The design-playground
 * routes under app/(experiments)/ already 404 in production, so they need no
 * explicit disallow.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: AI_CRAWLERS, allow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
