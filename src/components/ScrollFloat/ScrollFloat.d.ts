import type { ReactNode, RefObject } from 'react'

export default function ScrollFloat(props: {
  children: ReactNode
  id?: string
  scrollContainerRef?: RefObject<HTMLElement | null>
  triggerSelector?: string
  containerClassName?: string
  textClassName?: string
  effect?: 'float' | 'flip' | 'scatter' | 'blur' | 'wave'
  splitBy?: 'chars' | 'words'
  direction?: 'up' | 'down'
  order?: 'start' | 'end' | 'center' | 'edges' | 'random'
  fromColor?: string
  animationDuration?: number
  ease?: string
  scrollStart?: string
  scrollEnd?: string
  stagger?: number
  distance?: number
  stretch?: number
  smoothing?: number
}): ReactNode
