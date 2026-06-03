import {
  Pacifico,
  Cormorant_Garamond,
  Frijole,
  Playfair_Display,
  Caveat,
  Permanent_Marker,
  Special_Elite,
  Indie_Flower,
  Space_Mono,
  DM_Serif_Display,
} from 'next/font/google'

export const pacifico = Pacifico({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-pacifico',
  display: 'swap',
})

export const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

export const frijole = Frijole({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-frijole',
  display: 'swap',
})

export const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
})

export const caveat = Caveat({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-caveat',
  display: 'swap',
})

export const permanentMarker = Permanent_Marker({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-permanent-marker',
  display: 'swap',
})

export const specialElite = Special_Elite({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-special-elite',
  display: 'swap',
})

export const indieFlower = Indie_Flower({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-indie-flower',
  display: 'swap',
})

export const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
  display: 'swap',
})

export const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-dm-serif',
  display: 'swap',
})

export const exploreFontVariables = [
  pacifico.variable,
  cormorant.variable,
  frijole.variable,
  playfair.variable,
  caveat.variable,
  permanentMarker.variable,
  specialElite.variable,
  indieFlower.variable,
  spaceMono.variable,
  dmSerif.variable,
].join(' ')
