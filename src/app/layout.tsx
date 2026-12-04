import type { Metadata, Viewport } from 'next'
import {
  Quicksand,
  Bricolage_Grotesque,
  DM_Serif_Display,
} from 'next/font/google'
import './globals.css'
import { AudioGateProvider } from '@/components/audio/AudioGate'
import SoundNudge from '@/components/audio/SoundNudge'
import JsonLd from '@/components/JsonLd'
import { SITE_GRAPH, SITE_URL } from '@/lib/structured-data'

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en-NZ"
      className={`${quicksand.variable} ${bricolage.variable} ${dmSerif.variable}`}
    >
      <body>
        <JsonLd data={SITE_GRAPH} />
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
