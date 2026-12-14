import { imageDims } from '@/lib/responsiveImage'
import { ResponsivePicture } from '@/components/media/ResponsivePicture'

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
  const dims = imageDims(src, { width, height })
  return (
    <ResponsivePicture
      src={src}
      alt={alt}
      width={dims.width || width}
      height={dims.height || height}
      className={className}
      sizes="(max-width: 768px) 100vw, 960px"
      loading="eager"
      fetchPriority={fetchPriority}
    />
  )
}
