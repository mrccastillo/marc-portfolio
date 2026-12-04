import {
  SiDocker,
  SiExpress,
  SiFirebase,
  SiFlutter,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiReact,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si'
import LogoLoop from './LogoLoop/LogoLoop.jsx'
import './AboutStack.css'

const technologyLogos = [
  { node: <SiReact aria-hidden="true" />, title: 'React', hoverColor: '#087ea4' },
  { node: <SiNextdotjs aria-hidden="true" />, title: 'Next.js' },
  { node: <SiTypescript aria-hidden="true" />, title: 'TypeScript', hoverColor: '#3178c6' },
  { node: <SiTailwindcss aria-hidden="true" />, title: 'Tailwind CSS', hoverColor: '#0891b2' },
  { node: <SiFlutter aria-hidden="true" />, title: 'Flutter', hoverColor: '#027dfd' },
  { node: <SiNodedotjs aria-hidden="true" />, title: 'Node.js', hoverColor: '#417e38' },
  { node: <SiExpress aria-hidden="true" />, title: 'Express' },
  { node: <SiMongodb aria-hidden="true" />, title: 'MongoDB', hoverColor: '#008659' },
  { node: <SiSupabase aria-hidden="true" />, title: 'Supabase', hoverColor: '#198754' },
  { node: <SiPostgresql aria-hidden="true" />, title: 'PostgreSQL', hoverColor: '#4169e1' },
  { node: <SiFirebase aria-hidden="true" />, title: 'Firebase', hoverColor: '#c74b14' },
  { node: <SiDocker aria-hidden="true" />, title: 'Docker', hoverColor: '#1579cf' },
]

export default function AboutStack() {
  return (
    <div className="about-stack">
      <LogoLoop
        logos={technologyLogos}
        ariaLabel="Technology stack"
        speed={40}
        logoHeight={39}
        gap={40}
        labels="below"
        fadeOutWidth={0.06}
      />
    </div>
  )
}
