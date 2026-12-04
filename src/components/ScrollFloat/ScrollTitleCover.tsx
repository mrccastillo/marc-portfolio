import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import ScrollFloat from './ScrollFloat.jsx'
import TechText from '../TechText/TechText.jsx'
import './ScrollTitleCover.css'

export default function ScrollTitleCover({ children, id, tech = false }: { children: string; id?: string; tech?: boolean }) {
  const coverRef = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const cover = coverRef.current
    const title = cover?.querySelector('h2')
    if (!cover || !title) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: cover.parentElement,
          start: 'top top-=58%',
          end: () => `+=${cover.clientHeight * 1.08}`,
          scrub: true,
        },
      })
        .to(title, { scale: 0.58, opacity: tech ? 0.6 : 0.12, duration: 0.62 })
        .to(title, { scale: 0.46, ...(tech ? { autoAlpha: 0 } : { opacity: 0 }), duration: 0.46 })
    })
    return () => media.revert()
  }, { scope: coverRef, dependencies: [tech], revertOnUpdate: true })

  const heading = (
    <ScrollFloat
      id={id}
      triggerSelector=".scroll-title-section"
      scrollStart="top 10%"
      scrollEnd="top top-=50%"
      ease="power2.out"
      distance={96}
      stretch={1.65}
      stagger={0.045}
      smoothing={0}
    >
      {children}
    </ScrollFloat>
  )

  return (
    <div className="scroll-title-cover" ref={coverRef}>
      {tech ? (
        <h2 id={id} className="scroll-float scroll-title-tech">
          <span className="scroll-float-text">{children}</span>
          <span aria-hidden="true" className="scroll-title-tech-canvas">
            <TechText text={children.toUpperCase()} fontWeight={850} fontSize={256} letterSpacing={-0.038}
              reveal="letter" dashLength={4} dashGap={2} specks={15} scrollFloat clickKick sweep={false} />
          </span>
        </h2>
      ) : heading}
    </div>
  )
}
