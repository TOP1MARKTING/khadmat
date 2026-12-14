import { cn } from '@/lib/cn'
import { imageDims, srcSetFor, variantPath, versionImageUrl } from '@/lib/responsiveImage'

type Props = {
  src: string
  alt: string
  width?: number
  height?: number
  className?: string
  sizes?: string
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
}

export function ResponsivePicture({
  src,
  alt,
  width,
  height,
  className,
  sizes = '(max-width: 768px) 100vw, 720px',
  loading = 'lazy',
  fetchPriority = 'auto',
}: Props) {
  const dims = imageDims(src, {
    width: width || 1200,
    height: height || 800,
  })
  const avif = variantPath(src, 'avif')
  const webp = variantPath(src, 'webp')
  const avifSet = srcSetFor(src, 'avif')
  const webpSet = srcSetFor(src, 'webp')
  const isAbsoluteCover = Boolean(className?.includes('absolute'))
  const imgClass = isAbsoluteCover ? 'size-full object-cover' : className

  const img = (
    <img
      src={versionImageUrl(src)}
      alt={alt}
      width={width || dims.width}
      height={height || dims.height}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      className={imgClass}
    />
  )

  if (!avif || !webp || !avifSet || !webpSet) return img

  return (
    <picture className={cn(isAbsoluteCover ? 'absolute inset-0 size-full' : undefined)}>
      <source type="image/avif" srcSet={avifSet} sizes={sizes} />
      <source type="image/webp" srcSet={webpSet} sizes={sizes} />
      {img}
    </picture>
  )
}
