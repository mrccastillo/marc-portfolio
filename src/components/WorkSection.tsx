import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type Lenis from 'lenis'
import { FaGithub } from 'react-icons/fa'
import { FiExternalLink } from 'react-icons/fi'
import CircularCarousel from './CircularCarousel/CircularCarousel.jsx'
import type { CircularCarouselHandle } from './CircularCarousel/CircularCarousel.jsx'
import ansuPreview from '../assets/project-placeholders/ansu.webp'
import kalingaSpaPreview from '../assets/project-placeholders/kalinga-spa.webp'
import laundryKingPreview from '../assets/project-placeholders/laundry-king.webp'
import './WorkSection.css'

type Project = {
  name: string
  description: string
  preview: string
  url: string
  githubUrl?: string
}

const projects: Project[] = [
  {
    name: 'Kalinga Spa',
    description: 'A booking platform where customers can reserve appointments and staff can manage schedules from a dashboard. The platform has generated ₱2.5 million in total revenue.',
    preview: kalingaSpaPreview,
    url: 'https://kalingaspa.com/',
  },
  {
    name: 'Ansu',
    description: 'An AI-assisted Windows app for building repeatable browser and desktop workflows. Its first release connected Google Sheets to Gmail, with built-in checks and human approval.',
    preview: ansuPreview,
    url: 'https://heyansu.com/',
  },
  {
    name: 'Laundry King MNL',
    description: 'A web app and companion React Native mobile app for a laundry business. The project gained active users and contributed to roughly ₱1 million in total earnings.',
    preview: laundryKingPreview,
    url: 'https://laundrykingmnl.com/',
  },
]

const previews = projects.map(({ name, preview }) => ({ src: preview, title: name }))
const gesturePause = 145

function getScrollRange(section: HTMLElement, panel: HTMLDivElement) {
  const sectionBounds = section.getBoundingClientRect()
  return {
    distance: sectionBounds.height - panel.getBoundingClientRect().height,
    offset: -sectionBounds.top,
  }
}

type ScrollRange = ReturnType<typeof getScrollRange>

function isPinned({ distance, offset }: ScrollRange) {
  return distance > 0 && offset >= -1 && offset <= distance + 1
}

function menuIsOpen(target: EventTarget | null) {
  return target instanceof Element && target.closest('.staggered-menu-wrapper[data-open]')
}

export default function WorkSection({
  lenisRef,
  githubProfileUrl,
}: {
  lenisRef: RefObject<Lenis | null>
  githubProfileUrl: string
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const carouselRef = useRef<CircularCarouselHandle>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const project = projects[activeIndex]

  const canStep = useEffectEvent((direction: number) =>
    direction > 0 ? activeIndex < projects.length - 1 : activeIndex > 0,
  )

  useEffect(() => {
    const section = sectionRef.current
    const panel = panelRef.current
    if (!section || !panel) return

    let wheelTimer: number | undefined
    let wheelDirection = 0
    let touch: { x: number; y: number; returning: boolean; handled?: boolean } | undefined

    const keepGesture = (direction: number) => {
      window.clearTimeout(wheelTimer)
      wheelDirection = direction
      wheelTimer = window.setTimeout(() => { wheelTimer = undefined }, gesturePause)
    }

    const scrollToPin = (offset: number, immediate: boolean) => {
      const lenis = lenisRef.current
      if (lenis) lenis.scrollTo(window.scrollY + offset, { immediate })
      else window.scrollBy({ top: offset, behavior: immediate ? 'instant' : 'smooth' })
    }

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.cancelable || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || menuIsOpen(event.target)) return
      const range = getScrollRange(section, panel)
      if (range.distance <= 0) return

      const direction = Math.sign(event.deltaY)
      if (wheelTimer !== undefined && direction === wheelDirection) {
        event.preventDefault()
        keepGesture(direction)
        return
      }

      window.clearTimeout(wheelTimer)
      wheelTimer = undefined
      const delta = event.deltaY * (event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? window.innerHeight : 1)
      const lenis = lenisRef.current
      const pendingScroll = lenis?.isScrolling === 'smooth' ? lenis.targetScroll - window.scrollY : 0
      const projectedOffset = range.offset + pendingScroll + delta
      if (isPinned(range)) {
        if (!canStep(direction)) return
        event.preventDefault()
        keepGesture(direction)
        scrollToPin(0, true)
        carouselRef.current?.stepBy(direction)
      } else if (direction > 0 && range.offset < -1 && projectedOffset >= 0) {
        event.preventDefault()
        keepGesture(direction)
        scrollToPin(-range.offset, false)
      } else if (direction < 0 && range.offset > range.distance + 1 && projectedOffset <= range.distance) {
        event.preventDefault()
        keepGesture(direction)
        scrollToPin(range.distance - range.offset, false)
      }
    }

    const handleTouchStart = (event: TouchEvent) => {
      const finger = event.touches[0]
      touch = undefined
      if (event.touches.length !== 1 || !finger || menuIsOpen(event.target)) return
      const range = getScrollRange(section, panel)
      touch = {
        x: finger.clientX,
        y: finger.clientY,
        returning: range.distance > 0
          && range.offset > range.distance + 1
          && range.offset <= range.distance + window.innerHeight,
      }
    }

    const handleTouchMove = (event: TouchEvent) => {
      const finger = event.touches[0]
      if (!touch || !finger || event.touches.length !== 1 || !event.cancelable) return
      if (touch.handled) {
        event.preventDefault()
        return
      }
      const dy = touch.y - finger.clientY
      const dx = touch.x - finger.clientX
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return
      const range = getScrollRange(section, panel)
      if (touch.returning && dy < -Math.abs(dx)) {
        // Follow the finger up to the pin, then consume the rest of the swipe.
        const toPin = Math.min(0, range.distance - range.offset)
        event.preventDefault()
        scrollToPin(Math.max(dy, toPin), true)
        touch.x = finger.clientX
        touch.y = finger.clientY
        touch.handled = dy <= toPin
        return
      }
      const direction = Math.sign(dy)
      if (Math.abs(dy) <= Math.abs(dx) || !isPinned(range) || !canStep(direction)) {
        touch = undefined
        return
      }
      event.preventDefault()
      touch.handled = true
      scrollToPin(0, true)
      carouselRef.current?.stepBy(direction)
    }

    const handleTouchEnd = () => {
      touch = undefined
    }

    window.addEventListener('wheel', handleWheel, { capture: true, passive: false })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { capture: true, passive: false })
    window.addEventListener('touchend', handleTouchEnd)
    window.addEventListener('touchcancel', handleTouchEnd)
    return () => {
      window.removeEventListener('wheel', handleWheel, true)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove, true)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('touchcancel', handleTouchEnd)
      window.clearTimeout(wheelTimer)
    }
  }, [lenisRef])

  return (
    <section
      className="work-section"
      id="work"
      ref={sectionRef}
      aria-label="Projects"
    >
      <div className="work-panel" ref={panelRef}>
        <div className="work-panel-inner">
          <div className="work-gallery">
            <CircularCarousel
              ref={carouselRef}
              items={previews}
              ariaLabel="Project previews"
              onChange={setActiveIndex}
              preset="cylinder"
              intro="rise"
              cardWidth={650}
              aspectRatio={16 / 9}
              gap={30}
              curve={0.7}
              tilt={0}
              perspective={1900}
              autoplay="off"
              minimumSlots={6}
              cornerRadius={2}
              depthFade={0.43}
              fadeColor="#111"
              innerShade={0.7}
              parallax={0.15}
              scrollTilt={5}
              stretch={0.2}
              actions={(
                <>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.name} website`}
                    title={`Open ${project.name} website`}
                  >
                    <FiExternalLink aria-hidden="true" />
                  </a>
                  <a
                    href={project.githubUrl ?? githubProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={project.githubUrl ? `View ${project.name} on GitHub` : 'View GitHub profile'}
                    title={project.githubUrl ? `View ${project.name} on GitHub` : 'View GitHub profile'}
                  >
                    <FaGithub aria-hidden="true" />
                  </a>
                </>
              )}
            />
          </div>
          <div className="work-project">
            <h2>{project.name}</h2>
            <p className="work-project-role">Co-founder</p>
            <p className="work-project-description">{project.description}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
