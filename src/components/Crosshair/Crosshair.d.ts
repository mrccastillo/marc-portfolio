import type { CSSProperties, ReactNode, RefObject } from 'react'

interface CrosshairProps {
  color?: string
  containerRef?: RefObject<HTMLElement | null> | null
  thickness?: number
  opacity?: number
  lineStyle?: 'solid' | 'dashed' | 'dotted'
  gap?: number
  fade?: number
  smoothing?: number
  showCoordinates?: boolean
  targetEffect?: 'lock' | 'glitch' | 'none'
  targetSelector?: string
  clickPulse?: boolean
  hideCursor?: boolean
  blendMode?: 'normal' | 'difference'
  className?: string
  style?: CSSProperties
}

export default function Crosshair(props: CrosshairProps): ReactNode
