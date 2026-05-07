import type { Metadata } from 'next'
import { Quicksand, Bricolage_Grotesque } from 'next/font/google'
import './globals.css'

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
    <html lang="en" className={`${quicksand.variable} ${bricolage.variable}`}>
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
