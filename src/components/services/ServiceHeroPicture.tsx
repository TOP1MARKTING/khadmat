import { getServiceHeroLcpSources } from '@/lib/serviceHeroLcp'

type Props = {
  src: string
  alt: string
  width: number
  height: number
  className?: string
  fetchPriority?: 'high' | 'low' | 'auto'
}

export function ServiceHeroPicture({
  src,
  alt,
  width,
  height,
  className,
  fetchPriority = 'high',
}: Props) {
  const lcp = getServiceHeroLcpSources(src)
  const isAbsoluteCover = Boolean(className?.includes('absolute'))
  const imgClassName = isAbsoluteCover ? 'size-full object-cover' : className

  const img = (
    <img
      src={lcp?.jpg ?? src}
      alt={alt}
      width={width}
      height={height}
      fetchPriority={fetchPriority}
      decoding="async"
      className={imgClassName}
    />
  )

  if (!lcp) return img

  return (
    <picture
      className={isAbsoluteCover ? 'absolute inset-0 size-full' : className}
    >
      <source srcSet={lcp.avif} type="image/avif" />
      <source srcSet={lcp.webp} type="image/webp" />
      {img}
    </picture>
  )
}