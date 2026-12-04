import fs from 'node:fs'
import path from 'node:path'
import Home from './Home'
import JsonLd from '@/components/JsonLd'
import { PROFILE_PAGE } from '@/lib/structured-data'

export const metadata = {
  // `absolute` opts the home title out of the layout's `%s — Maz Hermon`
  // template so it isn't doubled.
  title: {
    absolute: 'Maz Hermon — Digital creative, music maker, web developer',
  },
  description:
    'Maz Hermon is a Wellington web developer and music maker. Code, house music, a maths book for kids and drawings, all in one place.',
  alternates: { canonical: '/' },
}

const IMG_EXT = /\.(png|jpe?g|webp|svg)$/i
type Bucket = 'large' | 'medium' | 'small'

function readBucket(bucket: Bucket): string[] {
  const dir = path.join(process.cwd(), 'public', 'img', 'drawing-table', bucket)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => !f.startsWith('.') && IMG_EXT.test(f))
    .sort()
    .map((file) => `/img/drawing-table/${bucket}/${file}`)
}

export default function Page() {
  const drawings = [
    ...readBucket('large'),
    ...readBucket('medium'),
    ...readBucket('small'),
  ]
  return (
    <>
      <JsonLd data={PROFILE_PAGE} />
      <Home drawings={drawings} />
    </>
  )
}
