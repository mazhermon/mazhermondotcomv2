import type { MetadataRoute } from 'next'

const SITE_URL = 'https://mazhermon.com'

/** The 5 public launch routes. Experiments are excluded (they 404 in prod). */
export default function sitemap(): MetadataRoute.Sitemap {
  const routes: { path: string; priority: number }[] = [
    { path: '', priority: 1 },
    { path: '/code', priority: 0.8 },
    { path: '/music', priority: 0.8 },
    { path: '/mazmatics', priority: 0.8 },
    { path: '/drawing', priority: 0.8 },
  ]
  return routes.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: 'monthly',
    priority,
  }))
}
