import fs from 'node:fs'
import path from 'node:path'
import HomeShell from '@/components/shared/HomeShell'

const IMG_EXT = /\.(png|jpe?g|webp|svg)$/i
type Bucket = 'large' | 'medium' | 'small'

/* Read all drawing image paths from /public/img/drawing-table/{bucket}/
 * at build time so the home band can show real drawings without a
 * dedicated naming scheme — drop files in, they appear. */
function readBucket(bucket: Bucket): string[] {
  const dir = path.join(process.cwd(), 'public', 'img', 'drawing-table', bucket)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => !f.startsWith('.') && IMG_EXT.test(f))
    .sort()
    .map((file) => `/img/drawing-table/${bucket}/${file}`)
}

export default function Home() {
  const drawings = [
    ...readBucket('large'),
    ...readBucket('medium'),
    ...readBucket('small'),
  ]
  return <HomeShell drawings={drawings} />
}
