import type { CSSProperties, ReactNode } from 'react'

interface DitherVeilProps {
  src?: string
  fit?: 'contain' | 'cover'
  pattern?: 'bayer' | 'noise' | 'atkinson' | 'floyd' | 'lines'
  palette?: 'duotone' | 'rgb'
  pixelSize?: number
  levels?: number
  inkColor?: string
  paperColor?: string
  contrast?: number
  brightness?: number
  revealRadius?: number
  softness?: number
  linger?: number
  rimColor?: string
  rim?: number
  reverse?: boolean
  wander?: boolean
  clickBurst?: boolean
  preserveAlpha?: boolean
  className?: string
  style?: CSSProperties
}

export default function DitherVeil(props: DitherVeilProps): ReactNode
