import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { canonicalImagePath, versionImageUrl } from './image-hash.mjs'

/** Keep in sync with src/lib/serviceHeroLcp.ts */
const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
let DIMS = {}
try {
  const dimsPath = join(root, 'src/lib/generated/image-dims.json')
  if (existsSync(dimsPath)) DIMS = JSON.parse(readFileSync(dimsPath, 'utf8'))
} catch {
  DIMS = {}
}

function rasterBase(imagePath) {
  const path = canonicalImagePath(imagePath)
  if (!/\.(jpe?g|png|webp)$/i.test(path)) return null
  return { path, base: path.replace(/\.(jpe?g|png|webp)$/i, '') }
}

export function getServiceHeroLcpSources(imagePath) {
  const parsed = rasterBase(imagePath)
  if (!parsed) return null
  const dims = DIMS[parsed.path] || { width: 1200, height: 675 }
  const widths = [480, 768, 1200].filter((w) => w < dims.width)
  const avifSet = [
    ...widths.map((w) => `${versionImageUrl(`${parsed.base}-${w}.avif`)} ${w}w`),
    `${versionImageUrl(`${parsed.base}.avif`)} ${dims.width}w`,
  ].join(', ')
  const webpSet = [
    ...widths.map((w) => `${versionImageUrl(`${parsed.base}-${w}.webp`)} ${w}w`),
    `${versionImageUrl(`${parsed.base}.webp`)} ${dims.width}w`,
  ].join(', ')
  return {
    jpg: versionImageUrl(parsed.path),
    webp: versionImageUrl(`${parsed.base}.webp`),
    avif: versionImageUrl(`${parsed.base}.avif`),
    avifSet,
    webpSet,
    ...dims,
  }
}

export function serviceHeroPreloadTags(imagePath) {
  const v = getServiceHeroLcpSources(imagePath)
  if (!v) return ''
  return `<link rel="preload" as="image" href="${v.avif}" type="image/avif" fetchpriority="high" />`
}

export function serviceHeroPictureHtml(
  imagePath,
  { alt, className = '', width, height, absoluteImage, esc = (s) => s },
) {
  const v = getServiceHeroLcpSources(imagePath)
  const w = width ?? v?.width ?? 1200
  const h = height ?? (v ? Math.round((v.height / v.width) * w) : 675)
  const imgClass = className ? ` class="${className}"` : ''
  if (!v) {
    const src = esc(absoluteImage(imagePath))
    return `<img src="${src}" alt="${alt}" width="${w}" height="${h}" fetchpriority="high" decoding="async"${imgClass} />`
  }
  return `<picture>
  <source srcset="${esc(v.avifSet)}" type="image/avif" sizes="(max-width: 768px) 100vw, 960px" />
  <source srcset="${esc(v.webpSet)}" type="image/webp" sizes="(max-width: 768px) 100vw, 960px" />
  <img src="${esc(absoluteImage(v.jpg))}" alt="${alt}" width="${v.width || w}" height="${v.height || h}" fetchpriority="high" decoding="async" class="${className}" />
</picture>`
}