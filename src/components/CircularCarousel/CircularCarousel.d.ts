import type { CSSProperties, ReactNode, Ref } from 'react'

type CarouselItem = {
  src: string
  alt?: string
  title?: string
  subtitle?: string
}

export type CircularCarouselHandle = {
  stepBy: (direction: number) => void
}

export default function CircularCarousel(props: {
  ref?: Ref<CircularCarouselHandle>
  items?: CarouselItem[]
  preset?: 'cylinder' | 'orbit' | 'wheel' | 'panorama'
  intro?: 'assemble' | 'rise' | 'spin' | 'none'
  cardWidth?: number
  aspectRatio?: number
  gap?: number
  curve?: number
  tilt?: number
  perspective?: number
  autoplay?: 'drift' | 'step' | 'off'
  speed?: number
  interval?: number
  direction?: 'left' | 'right'
  draggable?: boolean
  momentum?: number
  snap?: boolean
  pauseOnHover?: boolean
  focusOnClick?: boolean
  parallax?: number
  scrollTilt?: number
  stretch?: number
  depthFade?: number
  fadeColor?: string
  innerShade?: number
  cornerRadius?: number
  captions?: boolean
  minimumSlots?: number
  ariaLabel?: string
  actions?: ReactNode
  onChange?: (index: number) => void
  onItemClick?: (item: CarouselItem, index: number) => void
  className?: string
  style?: CSSProperties
}): ReactNode
