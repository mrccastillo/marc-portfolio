export default function TechText(props: {
  text: string
  fontWeight?: number
  fontSize?: number
  letterSpacing?: number
  dashLength?: number
  dashGap?: number
  specks?: number
  intro?: 'none' | 'type' | 'assemble' | 'metrics'
  reveal?: 'area' | 'letter' | 'off'
  clickKick?: boolean
  sweep?: boolean
  scrollFloat?: boolean
  guides?: boolean
}): React.JSX.Element
