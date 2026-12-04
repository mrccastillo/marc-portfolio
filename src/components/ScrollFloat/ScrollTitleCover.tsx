import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import ScrollFloat from './ScrollFloat.jsx'
import './ScrollTitleCover.css'

export default function ScrollTitleCover({ children, id }: { children: string; id?: string }) {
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
        .to(title, { scale: 0.58, opacity: 0.12, duration: 0.62 })
        .to(title, { scale: 0.46, opacity: 0, duration: 0.46 })
    })
    return () => media.revert()
  }, { scope: coverRef })

  return (
    <div className="scroll-title-cover" ref={coverRef}>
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
    </div>
  )
}
