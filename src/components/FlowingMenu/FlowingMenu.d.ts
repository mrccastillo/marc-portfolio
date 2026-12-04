import type { CSSProperties, MouseEvent, ReactNode } from 'react'

type FlowingMenuItem = {
  text: string
  link?: string
  image?: string
  marquee?: string
  meta?: string
}

type FlowingMenuStyle = {
  duration?: number
  stretch?: number
  textColor?: string
  bgColor?: string
  marqueeBgColor?: string
  marqueeTextColor?: string
  className?: string
  style?: CSSProperties
}

type FlowingMenuRows = {
  layout?: 'rows'
  items?: FlowingMenuItem[]
  speed?: number
  direction?: 'left' | 'right' | 'alternate'
  followCursor?: number
  magnet?: number
  bandInset?: number
  carryContent?: boolean
  bandRadius?: number
  borderColor?: string
  dividers?: boolean
  dimInactive?: boolean
  align?: 'center' | 'left'
  showIndex?: boolean
  showArrow?: boolean
  imageShape?: 'pill' | 'rounded' | 'circle'
  intro?: boolean
  activeIndex?: number
  onItemClick?: (item: FlowingMenuItem, index: number, event: MouseEvent) => void
  ariaLabel?: string
}

export default function FlowingMenu(props: FlowingMenuStyle & (FlowingMenuRows | {
  layout: 'grid'
  children: ReactNode
})): ReactNode
