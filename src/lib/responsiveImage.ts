import dims from './generated/image-dims.json'

const SRCSET_WIDTHS = [480, 768, 1200]
const LOGO_WIDTHS = [64, 128, 256]

type Dims = { width: number; height: number }

const DIMS = dims as Record<string, Dims>

function rasterBase(src: string): { path: string; base: string } | null {
  const path = String(src || '').split('?')[0]
  if (!path.startsWith('/') || /^https?:/i.test(path)) return null
  if (!/\.(jpe?g|png|webp)$/i.test(path)) return null
  return { path, base: path.replace(/\.(jpe?g|png|webp)$/i, '') }
}

export function imageDims(src: string, fallback: Dims = { width: 1200, height: 800 }): Dims {
  const path = String(src || '').split('?')[0]
  return DIMS[path] || fallback
}

export function srcSetFor(src: string, format: 'avif' | 'webp', widths = SRCSET_WIDTHS): string {
  const parsed = rasterBase(src)
  if (!parsed) return ''
  const intrinsic = imageDims(parsed.path).width
  const parts: string[] = []
  for (const w of widths) {
    if (w < intrinsic) parts.push(`${parsed.base}-${w}.${format} ${w}w`)
  }
  parts.push(`${parsed.base}.${format} ${intrinsic}w`)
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
  return `${parsed.base}.${format}`
}
