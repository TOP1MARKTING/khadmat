import { canonicalImagePath, imageDims, variantPath, versionImageUrl } from '@/lib/responsiveImage'

export type ServiceHeroLcpSources = {
  jpg: string
  webp: string
  avif: string
  width: number
  height: number
}

export function getServiceHeroLcpSources(
  imagePath: string,
): ServiceHeroLcpSources | null {
  const path = canonicalImagePath(imagePath)
  const webp = variantPath(path, 'webp')
  const avif = variantPath(path, 'avif')
  if (!webp || !avif) return null
  const dims = imageDims(path, { width: 1200, height: 675 })
  return {
    jpg: versionImageUrl(path),
    webp,
    avif,
    ...dims,
  }
}

export function serviceHeroPreloadPath(imagePath: string): string | null {
  const v = getServiceHeroLcpSources(imagePath)
  return v?.avif ?? v?.webp ?? null
}
