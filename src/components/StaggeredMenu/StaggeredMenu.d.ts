import type { ReactNode } from 'react'

interface MenuLink {
  label: string
  link: string
}

interface StaggeredMenuItem extends MenuLink {
  ariaLabel?: string
  current?: boolean
}

interface StaggeredMenuProps {
  position?: 'left' | 'right'
  colors?: string[]
  items?: StaggeredMenuItem[]
  socialItems?: MenuLink[]
  displaySocials?: boolean
  displayItemNumbering?: boolean
  className?: string
  logoUrl?: string
  menuButtonColor?: string
  openMenuButtonColor?: string
  accentColor?: string
  changeMenuColorOnOpen?: boolean
  isFixed?: boolean
  closeOnClickAway?: boolean
  onMenuOpen?: () => void
  onMenuClose?: () => void
}

export function StaggeredMenu(props: StaggeredMenuProps): ReactNode
export default StaggeredMenu
