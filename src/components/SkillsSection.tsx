import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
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
import FlowingMenu from './FlowingMenu/FlowingMenu.jsx'
import ScrollTitleCover from './ScrollFloat/ScrollTitleCover'
import './SkillsSection.css'

gsap.registerPlugin(ScrollTrigger)

const coreStack = [
  { label: 'React', icon: SiReact },
  { label: 'Flutter', icon: SiFlutter },
  { label: 'Node.js', icon: SiNodedotjs },
]

const supportingStack = [
  { label: 'Next.js', icon: SiNextdotjs },
  { label: 'TypeScript', icon: SiTypescript },
  { label: 'Tailwind CSS', icon: SiTailwindcss },
  { label: 'Express', icon: SiExpress },
  { label: 'MongoDB', icon: SiMongodb },
  { label: 'Supabase', icon: SiSupabase },
  { label: 'PostgreSQL', icon: SiPostgresql },
  { label: 'Firebase', icon: SiFirebase },
  { label: 'Docker', icon: SiDocker },
]

export default function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const inventoryRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const inventory = inventoryRef.current
    const testimonials = document.getElementById('testimonials')

    if (inventory && testimonials) {
      const gray = getComputedStyle(testimonials).getPropertyValue('--testimonials-surface').trim()
      gsap.fromTo(inventory, { backgroundColor: '#fff' }, {
        backgroundColor: gray,
        ease: 'none',
        scrollTrigger: {
          trigger: testimonials,
          start: 'top bottom',
          end: 'top top',
          scrub: true,
        },
      })
    }
  }, { scope: sectionRef })

  return (
    <section
      className="skills-section scroll-title-section"
      id="skills"
      aria-label="Skills"
      ref={sectionRef}
    >
      <ScrollTitleCover>{'Tools of\nthe trade'}</ScrollTitleCover>

      <div className="skills-inventory" id="skill-set" ref={inventoryRef}>
        <FlowingMenu layout="grid" marqueeBgColor="var(--skills-ink)" marqueeTextColor="#fff">
          <ul className="skills-grid skills-grid--core" aria-label="Core stack" role="list">
            {coreStack.map(({ label, icon: Icon }) => (
              <li key={label} data-flowing-cell>
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
          <ul className="skills-grid skills-grid--supporting" aria-label="Additional technologies" role="list">
            {supportingStack.map(({ label, icon: Icon }) => (
              <li key={label} data-flowing-cell>
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </FlowingMenu>
      </div>
    </section>
  )
}
