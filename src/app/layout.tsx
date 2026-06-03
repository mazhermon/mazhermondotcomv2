import type { Metadata } from 'next'
import {
  Quicksand,
  Bricolage_Grotesque,
  Pacifico,
  Cormorant_Garamond,
  Frijole,
  Playfair_Display,
  DM_Serif_Display,
} from 'next/font/google'
import './globals.css'
import { AudioGateProvider } from '@/components/audio/AudioGate'

const quicksand = Quicksand({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-quicksand',
})

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz'],
  weight: 'variable',
  variable: '--font-bricolage',
})

const pacifico = Pacifico({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-pacifico',
  display: 'swap',
})

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const frijole = Frijole({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-frijole',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
})

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-dm-serif',
  display: 'swap',
})

const SITE_URL = 'https://mazhermon.com'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // `%s` is filled by each route's short title; the home route sets an
  // absolute title to opt out of the suffix. OG/Twitter titles derive from
  // the resolved title automatically, so they no longer need restating.
  title: {
    default: 'Maz Hermon — Front-End Developer & Digital Creative',
    template: '%s — Maz Hermon',
  },
  description:
    'Portfolio site for Maz Hermon. Front-end developer, digital creative, people & practice leader, conference speaker.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Maz Hermon',
    locale: 'en_NZ',
    // og:url intentionally omitted so it isn't pinned to the homepage on
    // sub-routes; the per-page canonical governs the page's identity.
  },
  twitter: {
    card: 'summary_large_image',
  },
}

/** Person + WebSite structured data for rich results. */
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Maz Hermon',
      url: SITE_URL,
      jobTitle: 'Front-End Developer & Digital Creative',
      // TODO(maz): add your real profile URLs (GitHub, Bluesky, LinkedIn,
      // Bandcamp/SoundCloud) here — `sameAs` is how search engines link this
      // Person entity to your other profiles. Left empty to avoid guessing.
      sameAs: [],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Maz Hermon',
      publisher: { '@id': `${SITE_URL}/#person` },
    },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${quicksand.variable} ${bricolage.variable} ${pacifico.variable} ${cormorant.variable} ${frijole.variable} ${playfair.variable} ${dmSerif.variable}`}
    >
      <body>
        {/* eslint-disable-next-line react/no-danger */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        {/* No <main> wrapper here: each page owns its own landmarks
            (SiteNav <header> + a single page <main>), so wrapping would
            create a duplicate/nested main landmark. */}
        <AudioGateProvider>{children}</AudioGateProvider>
      </body>
    </html>
  )
}
