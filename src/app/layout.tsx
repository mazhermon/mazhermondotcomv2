import type { Metadata, Viewport } from 'next'
import {
  Quicksand,
  Bricolage_Grotesque,
  DM_Serif_Display,
} from 'next/font/google'
import './globals.css'
import { AudioGateProvider } from '@/components/audio/AudioGate'
import SoundNudge from '@/components/audio/SoundNudge'

const quicksand = Quicksand({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-quicksand',
  // Legacy body fallback — only a few small labels still use it, so don't
  // let it compete with DM Serif / Bricolage on the critical path.
  preload: false,
})

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz'],
  weight: 'variable',
  variable: '--font-bricolage',
})

// Pacifico / Cormorant / Frijole / Playfair were only referenced by the
// experiment-only MoodWord/Hero/HomeShell (/v1), so they're not loaded on the
// launch routes — dropping them removes ~10 font files from every page.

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
    default: 'Maz Hermon — Digital creative, music maker, web developer',
    template: '%s — Maz Hermon',
  },
  description:
    'Maz Hermon is a Wellington web developer and music maker. Code, house music, a maths book for kids and drawings, all in one place.',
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

export const viewport: Viewport = {
  // Bone — tints mobile browser chrome to match the page.
  themeColor: '#ecebe6',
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
      jobTitle: 'Front-end engineer',
      worksFor: { '@type': 'Organization', name: 'Atlassian' },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Wellington',
        addressCountry: 'NZ',
      },
      knowsAbout: [
        'Front-end development',
        'Web animation',
        'Web Audio',
        'Accessibility',
        'Music production',
      ],
      // `sameAs` links this Person entity to Maz's other profiles.
      // TODO(maz): add LinkedIn (and any other profiles) once confirmed.
      sameAs: ['https://github.com/mazhermon'],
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
      className={`${quicksand.variable} ${bricolage.variable} ${dmSerif.variable}`}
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
        <AudioGateProvider>
          {children}
          <SoundNudge />
        </AudioGateProvider>
      </body>
    </html>
  )
}
