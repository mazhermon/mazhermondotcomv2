import {
  DM_Serif_Display,
  Caveat,
  Special_Elite,
  Permanent_Marker,
  Anton,
} from 'next/font/google'

export const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-dm-serif',
  display: 'swap',
})

export const caveat = Caveat({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-caveat',
  display: 'swap',
})

export const specialElite = Special_Elite({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-special-elite',
  display: 'swap',
})

export const permanentMarker = Permanent_Marker({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-permanent-marker',
  display: 'swap',
})

export const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
  display: 'swap',
})

export const lockupFontVariables = [
  dmSerif.variable,
  caveat.variable,
  specialElite.variable,
  permanentMarker.variable,
  anton.variable,
].join(' ')
