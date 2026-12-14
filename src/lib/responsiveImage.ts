import dims from './generated/image-dims.json'
import imageHashFile from './generated/image-hash.json'

const SRCSET_WIDTHS = [480, 768, 1200]
const LOGO_WIDTHS = [64, 128, 256]
const IMAGE_HASH = String((imageHashFile as { hash?: string }).hash || '')
const HASH_RE = /^[a-f0-9]{16}$/

type Dims = { width: number; height: number }

const DIMS = dims as Record<string, Dims>

export function canonicalImagePath(src: string): string {
  return String(src || '')
    .split('?')[0]
    .replace(/^\/images\/[a-f0-9]{16}\//, '/images/')
}

export function versionImageUrl(src: string): string {
  const raw = String(src || '')
  if (!raw || /^https?:\/\//i.test(raw) || raw.startsWith('data:')) return raw
  const path = canonicalImagePath(raw)
  if (!HASH_RE.test(IMAGE_HASH) || !path.startsWith('/images/')) return path
  return path.replace(/^\/images\//, `/images/${IMAGE_HASH}/`)
}

function rasterBase(src: string): { path: string; base: string } | null {
  const path = canonicalImagePath(src)
  if (!path.startsWith('/') || /^https?:/i.test(path)) return null
  if (!/\.(jpe?g|png|webp)$/i.test(path)) return null
  return { path, base: path.replace(/\.(jpe?g|png|webp)$/i, '') }
}

export function imageDims(src: string, fallback: Dims = { width: 1200, height: 800 }): Dims {
  return DIMS[canonicalImagePath(src)] || fallback
}

export function srcSetFor(src: string, format: 'avif' | 'webp', widths = SRCSET_WIDTHS): string {
  const parsed = rasterBase(src)
  if (!parsed) return ''
  const intrinsic = imageDims(parsed.path).width
  const parts: string[] = []
  for (const w of widths) {
    if (w < intrinsic) parts.push(`${versionImageUrl(`${parsed.base}-${w}.${format}`)} ${w}w`)
  }
  parts.push(`${versionImageUrl(`${parsed.base}.${format}`)} ${intrinsic}w`)
  return parts.join(', ')
}

export function logoSrcSet(src: string, format: 'avif' | 'webp'): string {
  const parsed = rasterBase(src)
  if (!parsed) return ''
  const intrinsic = imageDims(parsed.path, { width: 256, height: 256 }).width
  const parts: string[] = []
  for (const w of LOGO_WIDTHS) {
    if (w < intrinsic) parts.push(`${parsed.base}-${w}.${format} ${w}w`)
  }
  parts.push(`${parsed.base}.${format} ${intrinsic}w`)
  return parts.join(', ')
}

export function variantPath(src: string, format: 'avif' | 'webp'): string | null {
  const parsed = rasterBase(src)
  if (!parsed) return null
  return versionImageUrl(`${parsed.base}.${format}`)
}
