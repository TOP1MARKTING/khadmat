import { cn } from '@/lib/cn'
import { imageDims, logoSrcSet, variantPath } from '@/lib/responsiveImage'

type Variant = 'mark' | 'mark-light' | 'header' | 'lockup' | 'lockup-dark'

type Props = {
  className?: string
  variant?: Variant
  size?: 'sm' | 'md' | 'lg'
}

const markSizes = {
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-12',
}

const lockupHeights = {
  sm: 'h-9 max-h-9',
  md: 'h-11 max-h-11 sm:h-12 sm:max-h-12',
  lg: 'h-12 max-h-12 sm:h-14 sm:max-h-14',
}

const sources: Record<Variant, string> = {
  mark: '/logo.png',
  'mark-light': '/logo-light.png',
  header: '/logo-header.png',
  lockup: '/logo-lockup-light.png',
  'lockup-dark': '/logo-lockup-dark.png',
}

export function BrandLogo({ className, variant = 'mark', size = 'md' }: Props) {
  const isMark =
    variant === 'mark' || variant === 'mark-light' || variant === 'header'
  const src = sources[variant]
  const dims = imageDims(src, { width: 256, height: 256 })
  const avif = variantPath(src, 'avif')
  const webp = variantPath(src, 'webp')
  const imgClass = cn(
    'shrink-0',
    isMark
      ? cn(
          markSizes[size],
          variant === 'header'
            ? 'rounded-2xl object-cover shadow-sm ring-1 ring-black/10'
            : 'rounded-full object-cover shadow-sm ring-1 ring-black/10',
        )
      : cn(lockupHeights[size], 'w-auto object-contain'),
    className,
  )

  const img = (
    <img
      src={src}
      alt="ساعدني | Saedni"
      width={dims.width}
      height={dims.height}
      decoding="async"
      className={imgClass}
    />
  )

  if (!avif || !webp) return img

  return (
    <picture className="contents">
      <source
        type="image/avif"
        srcSet={logoSrcSet(src, 'avif')}
        sizes={isMark ? '48px' : '180px'}
      />
      <source
        type="image/webp"
        srcSet={logoSrcSet(src, 'webp')}
        sizes={isMark ? '48px' : '180px'}
      />
      {img}
    </picture>
  )
}
