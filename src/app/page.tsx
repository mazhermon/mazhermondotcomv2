import fs from 'node:fs'
import path from 'node:path'
import Home from './Home'

export const metadata = {
  // `absolute` opts the home title out of the layout's `%s — Maz Hermon`
  // template so it isn't doubled.
  title: { absolute: 'Maz Hermon — Front-End Developer & Digital Creative' },
  description:
    'Maz Hermon — front-end developer, conference speaker, and creator of Mazmatics. Code, music, drawing, and tools to help kids feel braver about maths.',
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
  return <Home drawings={drawings} />
}
