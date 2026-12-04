import type { CSSProperties, ReactNode } from 'react'

export default function CountUp(props: {
  to: number
  from?: number
  mode?: 'count' | 'roll'
  easing?: 'easeOut' | 'linear' | 'expo' | 'spring'
  format?: 'standard' | 'compact'
  decimals?: number
  direction?: 'up' | 'down'
  trigger?: 'view' | 'load'
  replayOnHover?: boolean
  delay?: number
  duration?: number
  className?: string
  style?: CSSProperties
  startWhen?: boolean
  separator?: string
  prefix?: string
  suffix?: string
  onStart?: () => void
  onEnd?: () => void
}): ReactNode
