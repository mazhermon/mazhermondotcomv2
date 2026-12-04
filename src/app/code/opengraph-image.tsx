import { ogCard, OG_SIZE } from '@/lib/og-card'

export const alt = 'Maz Hermon: front-end engineering and side projects'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function OpengraphImage() {
  return ogCard({
    section: 'Maz Hermon · Code',
    title: 'Code that asks itself a question',
    line: 'Front-end engineer at Atlassian. Sound, animation and WebGL on the side.',
  })
}
