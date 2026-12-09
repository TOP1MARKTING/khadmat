/** Hero images with WebP/AVIF variants for LCP (add path when variants exist under public/). */
const LCP_VARIANT_PATHS = new Set(['/images/services/painting.jpg'])

export type ServiceHeroLcpSources = {
  jpg: string
  webp: string
  avif: string
  /** Intrinsic width of the optimized assets */
  width: number
  /** Intrinsic height of the optimized assets */
  height: number
}

const HERO_INTRINSIC: Record<string, Pick<ServiceHeroLcpSources, 'width' | 'height'>> = {
  '/images/services/painting.jpg': { width: 1024, height: 682 },
}

export function getServiceHeroLcpSources(
  imagePath: string,
): ServiceHeroLcpSources | null {
  const path = imagePath.split('?')[0]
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

export function serviceHeroPreloadPath(imagePath: string): string | null {
  const v = getServiceHeroLcpSources(imagePath)
  return v?.avif ?? v?.webp ?? null
}