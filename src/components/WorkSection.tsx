import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import type Lenis from 'lenis'
import OptionWheel from './OptionWheel/OptionWheel.jsx'
import TargetCursor from './TargetCursor/TargetCursor.jsx'
import clickSound from '../assets/click-soft.wav'
import ansuPreview from '../assets/project-placeholders/ansu.webp'
import kalingaSpaPreview from '../assets/project-placeholders/kalinga-spa.webp'
import laundryKingPreview from '../assets/project-placeholders/laundry-king.webp'
import lumivalePreview from '../assets/project-placeholders/lumivale.webp'
import ternoPreview from '../assets/project-placeholders/terno.webp'
import tickTrackPreview from '../assets/project-placeholders/ticktrack.webp'
import './WorkSection.css'

type Project = {
  name: string
  description: ReactNode
  preview: string
  url?: string
}

const projects: Project[] = [
  {
    name: 'Kalinga Spa',
    description: (
      <>
        A spa booking and management platform that streamlines appointment reservations, staff scheduling,
        and business operations through an integrated dashboard. Co-founded and developed to support the
        business’s growth, the platform has generated over <strong>₱2.5 million in total revenue.</strong>
      </>
    ),
    preview: kalingaSpaPreview,
    url: 'https://kalingaspa.com/',
  },
  {
    name: 'Ansu',
    description: 'An AI-powered workflow automation platform built with .NET and TypeScript. Users can demonstrate a task once while Ansu learns the process, explains each step, and autonomously replicates the workflow without requiring coding or manual setup. Co-founded with a focus on its core architecture and automation capabilities.',
    preview: ansuPreview,
    url: 'https://heyansu.com/',
  },
  {
    name: 'Laundry King MNL',
    description: (
      <>
        A laundry service booking platform featuring a web application and companion React Native mobile app.
        Designed to streamline customer reservations and business operations, the platform gained active users
        and contributed to approximately <strong>₱1 million in total earnings.</strong> Co-founded and developed
        as a digital solution for the business.
      </>
    ),
    preview: laundryKingPreview,
    url: 'https://laundrykingmnl.com/',
  },
  {
    name: 'Terno',
    description: 'A fashion marketplace integrating virtual try-on technology into online shopping. Shoppers can explore clothing collections and preview how garments look on them in real time using their device’s camera before making a purchase. Co-founded to bridge fashion retail and interactive shopping experiences.',
    preview: ternoPreview,
    url: 'https://terno.ph/',
  },
  {
    name: 'TickTrack',
    description: (
      <>
        A factory issue management application developed in just three hours during the PMAX–EMAX Innovation
        Expo Hackathon. The platform routes reported issues to the appropriate technicians and tracks resolutions
        in real time. Recognized with <strong>2nd place</strong> among competing teams, including industry professionals.
      </>
    ),
    preview: tickTrackPreview,
  },
  {
    name: 'Lumivale',
    description: 'A digital marketing website built with Next.js and optimized for search engine visibility. Lumivale helps early-stage startups establish their online presence, reach their target audiences, and acquire their first customers through effective digital marketing strategies.',
    preview: lumivalePreview,
    url: 'https://lumivale.net/',
  },
]

const projectNames = projects.map(({ name }) => name)
const projectCount = projects.length
const gesturePause = 145

function getScrollRange(section: HTMLElement, panel: HTMLDivElement) {
  const sectionBounds = section.getBoundingClientRect()
  return {
    distance: sectionBounds.height - panel.getBoundingClientRect().height,
    offset: -sectionBounds.top,
  }
}

type ScrollRange = ReturnType<typeof getScrollRange>

function getProjectIndex(position: number) {
  return ((position % projectCount) + projectCount) % projectCount
}

function isPinned({ distance, offset }: ScrollRange) {
  return distance > 0 && offset >= -1 && offset <= distance + 1
}

function menuIsOpen(target: EventTarget | null) {
  return target instanceof Element && target.closest('.staggered-menu-wrapper[data-open]')
}

export default function WorkSection({
  lenisRef,
  compact,
}: {
  lenisRef: RefObject<Lenis | null>
  compact: boolean
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState(0)
  const index = getProjectIndex(position)
  const project = projects[index]

  const canStep = useEffectEvent((direction: number) =>
    direction > 0 ? getProjectIndex(position) < projectCount - 1 : getProjectIndex(position) > 0,
  )

  useEffect(() => {
    const section = sectionRef.current
    const panel = panelRef.current
    if (!section || !panel) return

    let wheelTimer: number | undefined
    let wheelDirection = 0
    let touch: { x: number; y: number; entering: boolean; returning: boolean; handled?: boolean } | undefined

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
        setPosition(current => current + direction)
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
        entering: compact && range.distance > 0
          && range.offset < -1 && range.offset >= -window.innerHeight,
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
      if ((touch.entering && dy > Math.abs(dx)) || (touch.returning && dy < -Math.abs(dx))) {
        // Follow the finger up to the pin, then consume the rest of the swipe.
        const toPin = touch.entering ? Math.max(0, -range.offset) : Math.min(0, range.distance - range.offset)
        const advance = touch.entering ? Math.min(dy, toPin) : Math.max(dy, toPin)
        event.preventDefault()
        scrollToPin(advance, true)
        touch.x = finger.clientX
        touch.y = finger.clientY
        touch.handled = advance === toPin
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
      setPosition(current => current + direction)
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
  }, [compact, lenisRef])

  function selectProject(index: number) {
    setPosition(current => {
      const change = getProjectIndex(index - getProjectIndex(current))
      return current + (change > projectCount / 2 ? change - projectCount : change)
    })
  }

  return (
    <section
      className="work-section"
      id="work"
      ref={sectionRef}
      aria-label="Projects"
    >
      {!compact && (
        <TargetCursor
          container={sectionRef}
          targetSelector=".work-wheel .option-wheel__item, .work-project-live, .work-drawing[href]"
          spinDuration={2}
          hideDefaultCursor
          parallaxOn
        />
      )}
      <div className="work-panel" ref={panelRef}>
        <div className="work-panel-inner">
          <div className="work-content">
            <div className="work-selector">
              <OptionWheel
                ariaLabel="Select a project"
                className="work-wheel"
                items={projectNames}
                position={position}
                onChange={selectProject}
                textColor="#e2e2e2"
                activeColor="#ffffff"
                side="left"
                fontSize={compact ? 3 : 4}
                spacing={compact ? 1.1 : 1.28}
                tilt={0}
                blur={0.8}
                fade={0.22}
                minOpacity={0.12}
                smoothing={190}
                inset={80}
                loop
                repeat
                draggable
                soundUrl={clickSound}
                soundVolume={0.5}
              />
            </div>
            <div className="work-project">
              <div className="work-scale" aria-hidden="true">
                {projects.map((item, i) => <i key={item.name} data-current={i === index || undefined} />)}
              </div>
              <a
                className="work-drawing"
                href={project.url}
                target={project.url ? '_blank' : undefined}
                rel={project.url ? 'noopener noreferrer' : undefined}
                tabIndex={project.url ? -1 : undefined}
              >
                <img key={project.preview} className="work-project-preview" src={project.preview} alt={`${project.name} preview`} width={960} height={540} />
              </a>
              <div className="work-details">
                <p>{project.description}</p>
                {project.url && (
                  <a
                    className="work-project-live"
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View project: ${project.name}`}
                  >
                    View project
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75">
                      <path d="M3 17 16 4M5 4h11v11" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
