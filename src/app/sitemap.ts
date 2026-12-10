import type { MetadataRoute } from 'next'

const SITE_URL = 'https://mazhermon.com'

/** Bump when a page's content meaningfully changes. Google uses lastmod
 *  (when it's honest) and ignores changefreq/priority, so those are omitted. */
const LAST_UPDATED = '2026-12-10'

/** The 5 public launch routes. Experiments are excluded (they 404 in prod). */
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/code', '/music', '/mazmatics', '/drawing'].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: LAST_UPDATED,
  }))
}
