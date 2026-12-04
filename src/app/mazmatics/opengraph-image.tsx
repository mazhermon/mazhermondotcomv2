import { ogCard, OG_SIZE } from '@/lib/og-card'

export const alt = 'Mazmatics: Fun Math for Kids, a maths book by Maz Hermon'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function OpengraphImage() {
  return ogCard({
    section: 'Maz Hermon · Mazmatics',
    title: 'Past the wobble',
    line: 'A story-led, drawing-heavy maths book for kids aged 7 to 10+.',
  })
}
