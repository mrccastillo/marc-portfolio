import type { ReactNode, RefObject } from 'react'

type ScrollEnd = string | ((trigger: HTMLElement) => string)

export default function ScrollReveal(props: {
  as?: 'p' | 'h2'
  children: ReactNode
  scrollContainerRef?: RefObject<HTMLElement | null>
  triggerSelector?: string
  highlightColor?: string
  mode?: 'scrub' | 'enter'
  splitBy?: 'words' | 'chars' | 'lines'
  effect?: 'fade' | 'rise' | 'flip' | 'scale'
  stagger?: number
  duration?: number
  smoothing?: number
  enableBlur?: boolean
  blurStrength?: number
  baseOpacity?: number
  baseRotation?: number
  baseOffset?: number
  rotationEnd?: ScrollEnd
  wordAnimationStart?: (trigger: HTMLElement) => string | undefined
  wordAnimationEnd?: ScrollEnd
  onRevealComplete?: () => void
  containerClassName?: string
  textClassName?: string
}): ReactNode
