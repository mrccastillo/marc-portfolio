import type { CSSProperties, ReactNode } from 'react'

interface CarouselItem {
  src: string
  alt?: string
  title?: string
  subtitle?: string
}

interface FlexCarouselProps {
  items?: CarouselItem[]
  preset?: 'liquid' | 'ribbon' | 'vortex' | 'arch'
  intro?: 'rise' | 'bloom' | 'spin' | 'deal' | 'none'
  fit?: 'natural' | 'portrait' | 'square' | 'landscape'
  cardHeight?: number
  gap?: number
  radius?: number
  imageZoom?: number
  lensWidth?: number
  lensHeight?: number
  tilt?: number
  roundness?: number
  bend?: number
  reach?: number
  curl?: 'twist' | 'rise' | 'fall'
  dispersion?: number
  liquid?: number
  followCursor?: boolean
  squeeze?: number
  focusOnClick?: boolean
  autoplay?: boolean
  interval?: number
  captions?: boolean
  captureWheel?: boolean
  onChange?: (index: number, item: CarouselItem) => void
  onSelect?: (index: number, item: CarouselItem) => void
  ariaLabel?: string
  fallback?: ReactNode
  className?: string
  style?: CSSProperties
}

export default function FlexCarousel(props: FlexCarouselProps): ReactNode
