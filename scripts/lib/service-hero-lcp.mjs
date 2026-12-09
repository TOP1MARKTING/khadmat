/** Keep in sync with src/lib/serviceHeroLcp.ts */
const LCP_VARIANT_PATHS = new Set(['/images/services/painting.jpg'])

const HERO_INTRINSIC = {
  '/images/services/painting.jpg': { width: 1024, height: 682 },
}

export function getServiceHeroLcpSources(imagePath) {
  const path = String(imagePath || '').split('?')[0]
  if (!LCP_VARIANT_PATHS.has(path)) return null
  const base = path.replace(/\.jpg$/i, '')
  const dims = HERO_INTRINSIC[path] ?? { width: 1200, height: 675 }
  return {
    jpg: path,
    webp: `${base}.webp`,
    avif: `${base}.avif`,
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
  <source srcset="${esc(absoluteImage(v.avif))}" type="image/avif" />
  <source srcset="${esc(absoluteImage(v.webp))}" type="image/webp" />
  <img src="${esc(absoluteImage(v.jpg))}" alt="${alt}" width="${w}" height="${h}" fetchpriority="high" decoding="async" class="${className}" />
</picture>`
}