import { ogCard, OG_SIZE } from '@/lib/og-card'

export const alt = 'Maz Hermon: sketches of imaginary characters'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function OpengraphImage() {
  return ogCard({
    section: 'Maz Hermon · Drawing',
    title: 'Loose sheets',
    line: 'Fantasy characters and imaginary creatures, drawn for fun.',
  })
}
