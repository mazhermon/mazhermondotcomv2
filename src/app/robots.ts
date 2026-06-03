import type { MetadataRoute } from 'next'

const SITE_URL = 'https://mazhermon.com'

/**
 * Allow all crawlers and point them at the sitemap. The design-playground
 * routes under app/(experiments)/ already 404 in production, so they need no
 * explicit disallow.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
