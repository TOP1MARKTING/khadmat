import { cn } from '@/lib/cn'
import { imageDims, srcSetFor, variantPath, versionImageUrl } from '@/lib/responsiveImage'

/** Single LCP hero — WebP preferred, JPG fallback. No slider. */
export const HERO_IMAGE = {
  webp: '/images/hero/hero-home.webp',
  jpg: '/images/hero/hero-11-contracting-desktop.jpg',
  altAr: 'أعمال مقاولات وتشطيب منازل في السعودية',
  altEn: 'Home contracting and finishing work in Saudi Arabia',
} as const

const desktopOverlay =
  'bg-[linear-gradient(180deg,rgba(12,14,12,0.55)_0%,rgba(12,14,12,0.42)_38%,rgba(12,14,12,0.72)_72%,rgba(12,14,12,0.92)_100%)]'

/** Full-bleed laptop hero background — one image only */
export function HeroBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <picture>
        <source
          srcSet={srcSetFor(HERO_IMAGE.webp, 'avif') || variantPath(HERO_IMAGE.webp, 'avif') || ''}
          sizes="100vw"
          type="image/avif"
        />
        <source
          srcSet={srcSetFor(HERO_IMAGE.webp, 'webp') || versionImageUrl(HERO_IMAGE.webp)}
          sizes="100vw"
          type="image/webp"
        />
        <img
          src={versionImageUrl(HERO_IMAGE.jpg)}
          alt=""
          width={imageDims(HERO_IMAGE.jpg, { width: 1600, height: 900 }).width}
          height={imageDims(HERO_IMAGE.jpg, { width: 1600, height: 900 }).height}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover object-center"
        />
      </picture>
      <div className={cn('absolute inset-0', desktopOverlay)} />
    </div>
  )
}

/** Mobile landscape image strip — single LCP image */
export function MobileWideHero({
  className,
  alt = '',
}: {
  className?: string
  alt?: string
}) {
  return (
    <div
      className={cn('relative w-full overflow-hidden bg-ink aspect-[16/10]', className)}
    >
      <picture>
        <source
          srcSet={srcSetFor(HERO_IMAGE.webp, 'avif') || variantPath(HERO_IMAGE.webp, 'avif') || ''}
          sizes="100vw"
          type="image/avif"
        />
        <source
          srcSet={srcSetFor(HERO_IMAGE.webp, 'webp') || versionImageUrl(HERO_IMAGE.webp)}
          sizes="100vw"
          type="image/webp"
        />
        <img
          src={versionImageUrl(HERO_IMAGE.jpg)}
          alt={alt}
          width={imageDims(HERO_IMAGE.webp, { width: 1200, height: 750 }).width}
          height={imageDims(HERO_IMAGE.webp, { width: 1200, height: 750 }).height}
          fetchPriority="high"
          decoding="async"
          className="size-full object-cover object-center"
        />
      </picture>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(23,25,22,0.35)_78%,rgba(23,25,22,0.55)_100%)]" />
    </div>
  )
}
