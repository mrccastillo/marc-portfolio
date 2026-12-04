import { useRef } from 'react'
import type { CSSProperties } from 'react'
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
import ScrollFloat from './ScrollFloat/ScrollFloat.jsx'
import './SkillsSection.css'

gsap.registerPlugin(ScrollTrigger)

const titleRevealScroll = 50
const titleExitScroll = titleRevealScroll + 8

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
  const coverRef = useRef<HTMLDivElement>(null)
  const inventoryRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const section = sectionRef.current
    const cover = coverRef.current
    const title = cover?.querySelector('.skills-title')
    const inventory = inventoryRef.current
    const testimonials = document.getElementById('testimonials')

    if (inventory && testimonials) {
      const gray = getComputedStyle(testimonials).backgroundColor
      gsap.fromTo([inventory, testimonials], { backgroundColor: '#fff' }, {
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

    if (!section || !cover || !title) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: `top top-=${titleExitScroll}%`,
          end: () => `+=${cover.clientHeight * 1.08}`,
          scrub: true,
        },
      })
        .to(title, { scale: 0.58, opacity: 0.12, duration: 0.62 })
        .to(title, { scale: 0.46, opacity: 0, duration: 0.46 })
    })
    return () => media.revert()
  }, { scope: sectionRef })

  return (
    <section
      className="skills-section"
      id="skills"
      aria-label="Skills"
      ref={sectionRef}
      style={{ '--skills-title-exit-scroll': `${titleExitScroll}svh` } as CSSProperties}
    >
      <div className="skills-cover" ref={coverRef}>
        <ScrollFloat
          containerClassName="skills-title"
          triggerSelector="#skills"
          scrollStart="top 10%"
          scrollEnd={`top top-=${titleRevealScroll}%`}
          ease="power2.out"
          distance={96}
          stretch={1.65}
          stagger={0.045}
          smoothing={0}
        >
          {'Tools of\nthe trade'}
        </ScrollFloat>
      </div>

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
