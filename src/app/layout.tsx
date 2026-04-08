import type { Metadata } from 'next'
import './globals.css'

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
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://use.typekit.net/atm4hil.css"
        />
      </head>
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
