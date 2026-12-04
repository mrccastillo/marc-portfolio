import type { CSSProperties, Key, ReactNode } from 'react'

type LogoItem = {
  title?: string
  href?: string
  hoverColor?: string
} & (
  | { node: ReactNode; ariaLabel?: string }
  | { src: string; alt?: string; srcSet?: string; sizes?: string; width?: number; height?: number }
)

export declare const LogoLoop: (props: {
  logos: LogoItem[]
  speed?: number
  direction?: 'left' | 'right' | 'up' | 'down'
  width?: number | string
  logoHeight?: number
  gap?: number
  pauseOnHover?: boolean
  hoverSpeed?: number
  fadeOut?: boolean
  fadeOutWidth?: number
  scaleOnHover?: boolean
  layout?: 'line' | 'wave' | 'arc' | 'orbit'
  bend?: number
  focus?: number
  magnify?: number
  tiltX?: number
  tiltY?: number
  step?: boolean
  muted?: number
  labels?: 'none' | 'inline' | 'below' | 'hover'
  draggable?: boolean
  scrollBoost?: number
  intro?: boolean
  renderItem?: (item: LogoItem, key: Key) => ReactNode
  ariaLabel?: string
  className?: string
  style?: CSSProperties
}) => ReactNode

export default LogoLoop
