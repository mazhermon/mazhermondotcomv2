import { ogCard, OG_SIZE } from '@/lib/og-card'

export const alt = 'Maz Hermon: web developer and music maker in Wellington, NZ'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function OpengraphImage() {
  return ogCard({
    section: 'Wellington, New Zealand',
    title: 'Maz Hermon',
    line: "Web developer and music maker. Code, music, kids' maths and drawing.",
  })
}
