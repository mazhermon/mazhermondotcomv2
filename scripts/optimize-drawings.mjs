#!/usr/bin/env node
/**
 * Drawing-folder image optimiser.
 *
 * Walks /public/img/drawing-table/{large,medium,small}/, resizes each
 * raster image to a reasonable max edge for its bucket, re-encodes as
 * WebP (smaller than JPEG, broad browser support), and moves the
 * original to `drawing-originals/<bucket>/` at the project root. That
 * folder is outside `public/` and git-ignored, so phone photos (and any
 * location data in them) are never served or committed. The output
 * WebP files carry no metadata.
 *
 * Skips:
 *   - Files starting with `.` (already-hidden / OS metadata)
 *   - SVG (already vector, no benefit)
 *   - Images already optimised on a previous run (matched via content
 *     hash in `scripts/drawings-manifest.json`)
 *
 * Runs automatically before `next build` via the `prebuild` script in
 * package.json. Also runnable on demand:
 *
 *   yarn optimize-images
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import sharp from 'sharp'

const ROOT = path.join(process.cwd(), 'public', 'img', 'drawing-table')

const BUCKETS = {
  large: { maxEdge: 2400, quality: 86 },
  medium: { maxEdge: 1600, quality: 82 },
  small: { maxEdge: 1000, quality: 80 },
}

const RASTER = /\.(png|jpe?g|webp)$/i
const ORIGINALS_ROOT = path.join(process.cwd(), 'drawing-originals')
// Kept in git so a fresh checkout (and the Vercel build) skips files that
// are already optimised instead of re-encoding them.
const MANIFEST_PATH = path.join(
  process.cwd(),
  'scripts',
  'drawings-manifest.json',
)

if (!fs.existsSync(ROOT)) {
  console.log(`[optimize-drawings] no folder at ${ROOT} — skipping`)
  process.exit(0)
}

const manifest = fs.existsSync(MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  : { entries: {} }

let processed = 0
let skipped = 0
let bytesIn = 0
let bytesOut = 0

function hashFile(filepath) {
  const buf = fs.readFileSync(filepath)
  return crypto.createHash('md5').update(buf).digest('hex').slice(0, 16)
}

for (const [bucket, settings] of Object.entries(BUCKETS)) {
  const bucketDir = path.join(ROOT, bucket)
  if (!fs.existsSync(bucketDir)) continue
  const originalsDir = path.join(ORIGINALS_ROOT, bucket)

  const files = fs
    .readdirSync(bucketDir)
    .filter((f) => !f.startsWith('.') && RASTER.test(f))

  for (const filename of files) {
    const filepath = path.join(bucketDir, filename)
    const stat = fs.statSync(filepath)
    const hash = hashFile(filepath)
    const key = `${bucket}/${filename}`

    if (manifest.entries[key]?.hash === hash) {
      skipped++
      continue
    }

    const baseName = filename.replace(RASTER, '')
    const outName = `${baseName}.webp`
    const outPath = path.join(bucketDir, outName)
    const tmpPath = `${outPath}.tmp`

    const img = sharp(filepath).rotate() // auto-orient via EXIF
    const meta = await img.metadata()
    if (
      (meta.width ?? 0) > settings.maxEdge ||
      (meta.height ?? 0) > settings.maxEdge
    ) {
      img.resize({
        width: settings.maxEdge,
        height: settings.maxEdge,
        fit: 'inside',
        withoutEnlargement: true,
      })
    }
    img.webp({ quality: settings.quality, effort: 5 })
    await img.toFile(tmpPath)
    const newSize = fs.statSync(tmpPath).size

    // Move the source file out of public/ so the bucket folder
    // only ever holds optimised webp files (and so re-runs don't
    // see the source twice). Skip the move if the source IS the
    // optimised output (already-webp file we just re-encoded).
    if (filename !== outName) {
      fs.mkdirSync(originalsDir, { recursive: true })
      const backupPath = path.join(originalsDir, filename)
      fs.renameSync(filepath, backupPath)
    }
    fs.renameSync(tmpPath, outPath)

    manifest.entries[`${bucket}/${outName}`] = {
      hash: hashFile(outPath),
      sourceHash: hash,
      sourceName: filename,
      width: meta.width,
      height: meta.height,
      bytesIn: stat.size,
      bytesOut: newSize,
    }
    // If the input name differs from the output name, drop the
    // stale input entry from the manifest so it doesn't accumulate.
    if (filename !== outName) delete manifest.entries[key]

    processed++
    bytesIn += stat.size
    bytesOut += newSize
    console.log(
      `[${bucket}] ${filename} → ${outName}   ${(stat.size / 1024).toFixed(0)} KB → ${(newSize / 1024).toFixed(0)} KB`,
    )
  }
}

fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2))

const savedMB = (bytesIn - bytesOut) / 1024 / 1024
if (processed === 0) {
  console.log(
    `[optimize-drawings] nothing to do — ${skipped} file(s) already optimised`,
  )
} else {
  console.log(
    `[optimize-drawings] processed ${processed}, skipped ${skipped}, saved ${savedMB.toFixed(2)} MB`,
  )
}
