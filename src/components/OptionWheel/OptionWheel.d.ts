import type { ReactNode } from 'react'

interface OptionWheelProps {
  items?: string[]
  defaultSelected?: number
  position?: number
  onChange?: (index: number, item: string) => void
  ariaLabel?: string
  textColor?: string
  activeColor?: string
  side?: 'left' | 'right'
  fontSize?: number
  spacing?: number
  curve?: number
  tilt?: number
  blur?: number
  fade?: number
  minOpacity?: number
  smoothing?: number
  inset?: number
  loop?: boolean
  repeat?: boolean
  draggable?: boolean
  soundUrl?: string
  soundVolume?: number
  className?: string
}

export default function OptionWheel(props: OptionWheelProps): ReactNode
