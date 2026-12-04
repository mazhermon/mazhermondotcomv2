import { ogCard, OG_SIZE } from '@/lib/og-card'

export const alt = 'Maz Hermon: music as 9cups, Mazroy and more'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function OpengraphImage() {
  return ogCard({
    section: 'Maz Hermon · Music',
    title: 'Five aliases, several records',
    line: 'House and UKG as 9cups, plus a band, folk songs and live-synth jams.',
  })
}
