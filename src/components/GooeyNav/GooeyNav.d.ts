import type { CSSProperties, ReactNode } from 'react'

interface GooeyNavItem {
  label: string
  href?: string
  icon?: ReactNode
}

interface GooeyNavProps {
  items?: GooeyNavItem[]
  initialActiveIndex?: number
  activeIndex?: number
  onChange?: (index: number, item: GooeyNavItem) => void
  theme?: 'light' | 'dark'
  color?: string
  activeTextColor?: string
  colors?: string[]
  size?: 'sm' | 'md' | 'lg'
  frame?: boolean
  animationTime?: number
  particleCount?: number
  spread?: number
  timeVariance?: number
  gooeyness?: number
  wobble?: number
  hoverEffect?: boolean
  className?: string
  style?: CSSProperties
}

export default function GooeyNav(props: GooeyNavProps): ReactNode
