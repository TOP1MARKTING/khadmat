/**
 * Generate WebP/AVIF + width srcset variants for public raster images.
 * Skips a dest if it is newer than the source.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pub = join(root, 'public')
const WIDTHS = [480, 768, 1200]
const RASTER = /\.(jpe?g|png|webp)$/i

const targets = [
  join(pub, 'images', 'services'),
  join(pub, 'images', 'hero'),
  join(pub, 'images', 'cities'),
  join(pub, 'images', 'team'),
  join(pub, 'images', 'blog'),
]

function listFiles(dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const name of readdirSync(dir)) {
    const file = join(dir, name)
    const st = statSync(file)
    if (st.isDirectory()) out.push(...listFiles(file))
    else if (st.isFile() && RASTER.test(name) && !/-\d+\.(webp|avif)$/i.test(name)) {
      // Skip already-generated width variants if a parent raster exists.
      if (/\.(webp|avif)$/i.test(name)) {
        const base = name.replace(/\.(webp|avif)$/i, '')
        const siblings = readdirSync(dir)
        const hasSource = siblings.some((s) =>
          new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.(jpe?g|png)$`, 'i').test(s),
        )
        if (hasSource) continue
      }
      out.push(file)
    }
  }
  return out
}

function newer(src, dest) {
  if (!existsSync(dest)) return false
  return statSync(dest).mtimeMs >= statSync(src).mtimeMs
}

const dims = {}

async function writeVariant(src, dest, width, format) {
  mkdirSync(dirname(dest), { recursive: true })
  if (newer(src, dest)) return
  let pipeline = sharp(src).rotate()
  if (width) pipeline = pipeline.resize({ width, withoutEnlargement: true })
  if (format === 'avif') pipeline = pipeline.avif({ quality: 48, effort: 4 })
  else if (format === 'webp') pipeline = pipeline.webp({ quality: 72, effort: 4 })
  await pipeline.toFile(dest)
}

async function processRaster(file) {
  const rel = `/${relative(pub, file).replace(/\\/g, '/')}`
  const meta = await sharp(file).metadata()
  const width = meta.width || 1200
  const height = meta.height || 800
  dims[rel] = { width, height }
  const base = file.replace(RASTER, '')
  const srcExt = extname(file).toLowerCase()

  await writeVariant(file, `${base}.webp`, null, 'webp')
  await writeVariant(file, `${base}.avif`, null, 'avif')
  for (const w of WIDTHS) {
    if (w >= width) continue
    await writeVariant(file, `${base}-${w}.webp`, w, 'webp')
    await writeVariant(file, `${base}-${w}.avif`, w, 'avif')
  }
  if (srcExt === '.png') {
    dims[rel.replace(/\.png$/i, '.webp')] = { width, height }
  }
}

async function processLogo(file) {
  const rel = `/${relative(pub, file).replace(/\\/g, '/')}`
  const meta = await sharp(file).metadata()
  dims[rel] = { width: meta.width || 256, height: meta.height || 256 }
  const base = file.replace(/\.png$/i, '')
  await writeVariant(file, `${base}.webp`, null, 'webp')
  await writeVariant(file, `${base}.avif`, null, 'avif')
  for (const w of [64, 128, 256]) {
    if (w >= (meta.width || 256)) continue
    await writeVariant(file, `${base}-${w}.webp`, w, 'webp')
    await writeVariant(file, `${base}-${w}.avif`, w, 'avif')
  }
}

const files = targets.flatMap(listFiles)
const logos = readdirSync(pub)
  .filter((name) => /^logo.*\.png$/i.test(name))
  .map((name) => join(pub, name))

for (const file of files) await processRaster(file)
for (const file of logos) await processLogo(file)

const json = `${JSON.stringify(dims, null, 2)}\n`
writeFileSync(join(root, 'src/lib/generated/image-dims.json'), json, 'utf8')
writeFileSync(join(pub, 'image-dims.json'), json, 'utf8')

function listAllFiles(dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const name of readdirSync(dir)) {
    const file = join(dir, name)
    const st = statSync(file)
    if (st.isDirectory()) out.push(...listAllFiles(file))
    else if (st.isFile()) out.push(file)
  }
  return out
}

const hash = createHash('sha256')
for (const file of listAllFiles(join(pub, 'images')).sort()) {
  if (!/\.(jpe?g|png|webp|avif)$/i.test(file)) continue
  hash.update(relative(pub, file).replace(/\\/g, '/'))
  hash.update(readFileSync(file))
}
const imageHash = hash.digest('hex').slice(0, 16)
const hashJson = `${JSON.stringify({ hash: imageHash }, null, 2)}\n`
mkdirSync(join(root, 'src/lib/generated'), { recursive: true })
writeFileSync(join(root, 'src/lib/generated/image-hash.json'), hashJson, 'utf8')
console.log(`optimize-images → ${files.length} rasters + ${logos.length} logos; hash ${imageHash}`)
