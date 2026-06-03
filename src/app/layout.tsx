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

export const metadata: Metadata = {
  title: 'Maz Hermon — Front-End Developer & Digital Creative',
  description:
    'Portfolio site for Maz Hermon. Front-end developer, digital creative, people & practice leader, conference speaker.',
  openGraph: {
    title: 'Maz Hermon — Front-End Developer & Digital Creative',
    description:
      'Portfolio site for Maz Hermon. Front-end developer, digital creative, people & practice leader.',
    type: 'website',
    url: 'https://mazhermon.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Maz Hermon — Front-End Developer & Digital Creative',
  },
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
        <AudioGateProvider>
          <main>{children}</main>
        </AudioGateProvider>
      </body>
    </html>
  )
}
