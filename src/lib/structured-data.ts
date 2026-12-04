/* schema.org JSON-LD for the site.
 *
 * Every entity links back to one Person (`#person`), so search engines and
 * AI answer engines see a single, consistent identity across pages.
 */
import { ALIAS_LINKS, ALIAS_ORDER } from '@/lib/music-aliases'
import { CODE_PROJECTS } from '@/lib/projects'

export const SITE_URL = 'https://mazhermon.com'
export const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`

const personRef = { '@id': PERSON_ID }

/** Site-wide graph: rendered once in the root layout. */
export const SITE_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Maz Hermon',
      url: SITE_URL,
      image: `${SITE_URL}/opengraph-image`,
      description:
        'Front-end engineer at Atlassian in Wellington, New Zealand. Makes interactive web work with animation, Web Audio and WebGL, house and UKG music as 9cups, the Mazmatics maths book for kids, and drawings.',
      jobTitle: 'Front-end engineer',
      worksFor: {
        '@type': 'Organization',
        name: 'Atlassian',
        url: 'https://www.atlassian.com',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Wellington',
        addressCountry: 'NZ',
      },
      knowsAbout: [
        'Front-end development',
        'React',
        'Next.js',
        'TypeScript',
        'Web animation',
        'Web Audio API',
        'WebGL',
        'Three.js',
        'Web accessibility',
        'Music production',
      ],
      sameAs: [
        'https://github.com/mazhermon',
        'https://www.linkedin.com/in/maz-hermon',
        'https://9cups.mazhermon.com/',
        'https://9cups.bandcamp.com/',
        'https://soundcloud.com/dj9cups',
        'https://open.spotify.com/artist/1VExMsPShzwuXk7zMDHbDJ',
        'https://mazmatics.com/',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: SITE_URL,
      name: 'Maz Hermon',
      inLanguage: 'en-NZ',
      publisher: personRef,
    },
  ],
}

/** Home is a profile page about the Person (Google's ProfilePage type). */
export const PROFILE_PAGE = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: SITE_URL,
  name: 'Maz Hermon',
  isPartOf: { '@id': WEBSITE_ID },
  mainEntity: personRef,
}

/** One MusicGroup per alias, each a project of the same Person. */
export const MUSIC_GROUPS = {
  '@context': 'https://schema.org',
  '@graph': ALIAS_ORDER.map((alias) => {
    const links = ALIAS_LINKS[alias] ?? {}
    const sameAs = [
      links.website,
      links.bandcamp,
      links.soundcloud,
      links.spotify,
    ].filter(Boolean)
    return {
      '@type': 'MusicGroup',
      name: alias,
      url: `${SITE_URL}/music`,
      ...(sameAs.length ? { sameAs } : {}),
      member: personRef,
    }
  }),
}

/** The side projects on /code, as web applications authored by the Person. */
export const CODE_APPS = {
  '@context': 'https://schema.org',
  '@graph': CODE_PROJECTS.filter((p) => p.liveUrl).map((p) => ({
    '@type': 'WebApplication',
    name: p.title,
    url: p.liveUrl,
    description: p.summary,
    dateCreated: String(p.year),
    applicationCategory: p.tags.includes('education')
      ? 'EducationalApplication'
      : p.tags.includes('music')
        ? 'MultimediaApplication'
        : 'WebApplication',
    operatingSystem: 'Any (web browser)',
    author: personRef,
    ...(p.repoUrl ? { sameAs: p.repoUrl } : {}),
  })),
}

/** Serialise for a <script type="application/ld+json">, escaping `<` so a
 *  string can never close the script tag early. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
