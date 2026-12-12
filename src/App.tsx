import SplashModel from './components/SplashModel'
import DraftingForeground from './components/DraftingForeground'
import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import CountUp from './components/CountUp/CountUp.jsx'
import Crosshair from './components/Crosshair/Crosshair.jsx'
import DitherVeil from './components/DitherVeil/DitherVeil.jsx'
import GooeyNav from './components/GooeyNav/GooeyNav.jsx'
import ScrollReveal from './components/ScrollReveal/ScrollReveal.jsx'
import SkillsSection from './components/SkillsSection'
import PortfolioExperience from './components/PaperJourney/PortfolioExperience'
import StaggeredMenu from './components/StaggeredMenu/StaggeredMenu.jsx'
import TestimonialsSection from './components/TestimonialsSection'
import VariableProximity from './components/VariableProximity/VariableProximity'
import WorkSection from './components/WorkSection'

gsap.registerPlugin(useGSAP, SplitText)

const showTestimonials = false

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'Projects', href: '#work' },
  { label: 'About', href: '#about' },
  ...(showTestimonials ? [{ label: 'Testimonials', href: '#testimonials' }] : []),
  { label: 'Contact', href: '#contact' },
]

const githubProfileUrl = 'https://github.com/mrccastillo'
const linkedInProfileUrl = 'https://www.linkedin.com/in/mrccastillo/'
const facebookProfileUrl = 'https://www.facebook.com/marclowel.castillo/'
const contactEmail = 'marccastillo621@gmail.com'
const resumeUrl = `${import.meta.env.BASE_URL}CASTILLO%20-%20CV.pdf`

const socialItems = [
  { label: 'GitHub', link: githubProfileUrl },
  { label: 'LinkedIn', link: linkedInProfileUrl },
]

const mobileNavQuery = '(width < 768px)'
const portraitSrc = `${import.meta.env.BASE_URL}me_sample.png`

function getAboutRevealStart(section: HTMLElement) {
  return getComputedStyle(section).getPropertyValue('--about-reveal-start').trim() || undefined
}

function getAboutRevealEnd(section: HTMLElement) {
  const revealScroll = getComputedStyle(section).getPropertyValue('--about-reveal-scroll').trim()
  return revealScroll ? `top top-=${revealScroll}%` : 'bottom bottom'
}

function subscribeToMobileNav(onChange: () => void) {
  const media = window.matchMedia(mobileNavQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function isMobileNav() {
  return window.matchMedia(mobileNavQuery).matches
}

function getInitialActiveIndex() {
  const { hash } = window.location
  const target = hash === '#skills' || hash === '#skill-set' ? '#about' : hash
  return Math.max(0, navItems.findIndex(({ href }) => href === target))
}

const AboutRevealContext = createContext(false)

function AboutCountUp({ to, prefix }: { to: number; prefix?: string }) {
  const revealed = useContext(AboutRevealContext)
  return <CountUp to={to} prefix={prefix} duration={1} trigger="load" startWhen={revealed} />
}

function AboutSection() {
  const [revealed, setRevealed] = useState(false)

  // Keep the reveal mounted with the same words while the counters update.
  const section = useMemo(() => (
    <div className="about-story">
      <div className="about-surface">
        <div className="about-content">
          <ScrollReveal
            as="p"
            triggerSelector=".about-story"
            textClassName="about-statement"
            highlightColor="#6366f1"
            mode="scrub"
            splitBy="words"
            effect="fade"
            stagger={0.5}
            duration={0.8}
            smoothing={0}
            baseOpacity={0.1}
            baseRotation={0}
            baseOffset={37}
            enableBlur
            blurStrength={4}
            wordAnimationStart={getAboutRevealStart}
            wordAnimationEnd={getAboutRevealEnd}
            rotationEnd={getAboutRevealEnd}
            onRevealComplete={() => setRevealed(true)}
          >
            A student, <strong>software developer, and co-founder</strong> passionate about building ideas into impactful products.
            Focused on creating digital solutions that drive business growth, solve real-world problems, and turn opportunities into reality.
            Contributed to over{' '}
            <strong><AboutCountUp to={3.5} prefix="₱" /> million in business revenue</strong>
            {' '}and helped serve more than{' '}
            <strong><AboutCountUp to={650} /> customers</strong> through technology, innovation, and execution.
          </ScrollReveal>
        </div>
      </div>
    </div>
  ), [])

  return (
    <section id="about" aria-label="About" tabIndex={-1}>
      <AboutRevealContext value={revealed}>{section}</AboutRevealContext>
      <SkillsSection />
    </section>
  )
}

function PortfolioSplash({ progress, onDone }: { progress: number; onDone: () => void }) {
  const [timedOut, setTimedOut] = useState(false)
  const [assembled, setAssembled] = useState(false)

  useEffect(() => {
    const timeout = window.setTimeout(() => setTimedOut(true), 10_000)
    return () => window.clearTimeout(timeout)
  }, [])

  return (
    <div
      className="portfolio-splash"
      aria-hidden="true"
      data-finishing={(progress === 100 && assembled) || timedOut || undefined}
      onAnimationEnd={event => { if (event.target === event.currentTarget) onDone() }}
    >
      <div className="portfolio-splash-content">
        <div className="portfolio-splash-masthead">
          <span>Marc Castillo</span>
          <span>Portfolio</span>
        </div>
        <div className="portfolio-splash-main">
          <p className="portfolio-splash-title">A journey<br />is about to<br />unfold<span>.</span></p>
          <SplashModel onAssembled={() => setAssembled(true)} />
        </div>
        <div className="portfolio-splash-loader">
          <div className="portfolio-splash-status">
            <span>Loading</span>
            <span>{progress}%</span>
          </div>
          <div className="portfolio-splash-track">
            <div className="portfolio-splash-fill" style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
        </div>
      </div>
    </div>
  )
}

function Portfolio() {
  const containerRef = useRef<HTMLElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const [activeIndex, setActiveIndex] = useState(getInitialActiveIndex)
  const [navTheme, setNavTheme] = useState<'light' | 'dark'>('light')
  const [journeyProgress, setJourneyProgress] = useState(0)
  const [showSplash, setShowSplash] = useState(() => (
    (!window.location.hash || window.location.hash === '#home')
    && window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  ))
  const updateJourneyProgress = useCallback((progress: number) => {
    setJourneyProgress(current => Math.max(current, progress))
  }, [])
  const useMobileMenu = useSyncExternalStore(subscribeToMobileNav, isMobileNav)

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const intro = introRef.current
    const description = intro?.querySelector('p')
    if (!intro || !description) return

    // Reuse the title's existing letter spans so its proximity effect keeps ownership of the text.
    const letters = Array.from(intro.querySelectorAll('#home-title [data-word] > span'))
      .filter(letter => letter.textContent?.trim())
    const split = SplitText.create(description, { type: 'words', tag: 'span' })

    gsap.timeline({
      defaults: { duration: 0.75, ease: 'power3.out', clearProps: 'transform,opacity' },
      onComplete: () => { split.revert() },
    })
      .fromTo(letters, { yPercent: 35, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.035 })
      .fromTo(split.words, { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.015 }, 0.24)
  }, { scope: introRef })

  useEffect(() => {
    const snapSections = Array.from(document.querySelectorAll<HTMLElement>('#skill-set, [data-journey-transition]'))
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let touchStart: { scroll: number; tops: number[] } | undefined
    let heldWheelDirection = 0
    let lastWheelAt = -Infinity
    let holdWheelUntil = -Infinity

    const lenis = new Lenis({
      autoRaf: true,
      virtualScroll: ({ deltaX, deltaY, event }) => {
        if (event.defaultPrevented) return false
        if (!snapSections.length || event.ctrlKey) return true
        if (event.target instanceof Element && event.target.closest('.staggered-menu-panel')) return true

        if (event.type === 'touchstart') {
          touchStart = { scroll: window.scrollY, tops: snapSections.map(section => section.getBoundingClientRect().top) }
        }
        if (event.type !== 'wheel' || !event.cancelable || Math.abs(deltaX) >= Math.abs(deltaY)) return true
        touchStart = undefined

        const direction = Math.sign(deltaY)
        const now = event.timeStamp
        // Give the snap time to settle and consume the rest of the incoming wheel gesture.
        const holding = direction === heldWheelDirection
          && (now < holdWheelUntil || now - lastWheelAt < 75)
        lastWheelAt = now
        if (holding) {
          event.preventDefault()
          return false
        }

        heldWheelDirection = 0
        const position = findSnap(direction, top => {
          const distance = window.scrollY + top - lenis.targetScroll
          return top * direction > 1 && (distance - deltaY) * direction <= 0
        })
        if (!position) return true
        const { top } = position

        const duration = getSnapDuration(top)
        heldWheelDirection = direction
        holdWheelUntil = performance.now() + duration * 1000 + 45
        event.preventDefault()
        lenis.scrollTo(window.scrollY + top, {
          duration,
          programmatic: false,
          onComplete: () => {
            holdWheelUntil = Math.max(holdWheelUntil, performance.now() + 60)
          },
        })
        return false
      },
      prevent: element => element.classList.contains('staggered-menu-panel'),
    })
    lenisRef.current = lenis

    const about = document.getElementById('about')
    const work = document.getElementById('work')
    const uncoverMotion = window.matchMedia('(prefers-reduced-motion: no-preference) and (height > 40rem)')

    function getSnapDuration(distance: number) {
      return Math.min(1.2, Math.max(0.48, Math.abs(distance) / 500))
    }

    function findSnap(direction: number, crossed: (top: number, index: number) => boolean) {
      const positions = snapSections.map(section => ({ section, top: section.getBoundingClientRect().top }))
      const matches = ({ section, top }: (typeof positions)[number], index: number) =>
        (section.hasAttribute('data-journey-transition') || !reducedMotion.matches) && crossed(top, index)
      return direction > 0 ? positions.find(matches) : positions.findLast(matches)
    }

    function settleTouchScroll() {
      if (!touchStart) return
      const start = touchStart
      touchStart = undefined
      const direction = Math.sign(window.scrollY - start.scroll)
      if (!direction) return
      const position = findSnap(direction, (top, index) =>
        start.tops[index] * direction > 1 && top * direction < 0,
      )
      if (position) lenis.scrollTo(position.section, { duration: getSnapDuration(position.top) })
    }

    function scrollForAnchor(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target instanceof Element && event.target.closest('a[href^="#"]')
      if (!anchor) return

      touchStart = undefined
      heldWheelDirection = 0
      lenis.scrollTo(window.scrollY, { immediate: true })

      if (anchor.getAttribute('href') !== '#about' || !about || !uncoverMotion.matches) return
      const workBounds = work?.getBoundingClientRect()
      const leavingProjects = workBounds && workBounds.bottom > 0 && (workBounds.top <= 0 || work?.contains(anchor))
      if (!leavingProjects) return

      event.preventDefault()
      if (window.location.hash !== '#about') window.history.pushState(null, '', '#about')
      about.focus({ preventScroll: true })
      lenis.scrollTo(about, { duration: 0.2, easing: progress => progress ** 2 * (3 - 2 * progress) })
    }

    const hash = window.location.hash.slice(1)
    const initialSection = !showTestimonials && hash === 'testimonials' ? 'contact' : hash
    document.getElementById(initialSection)?.scrollIntoView({ behavior: 'instant' })
    document.addEventListener('scrollend', settleTouchScroll)
    window.addEventListener('click', scrollForAnchor, true)
    return () => {
      document.removeEventListener('scrollend', settleTouchScroll)
      window.removeEventListener('click', scrollForAnchor, true)
      lenisRef.current = null
      lenis.destroy()
    }
  }, [])

  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.site-header, .mobile-site-header')
    if (!header) return

    const sections = navItems.map(({ href }) => document.getElementById(href.slice(1)))
    const nav = header.querySelector('.gooey-nav, .sm-toggle')
    const work = document.getElementById('work')

    const syncNavigation = () => {
      const readingLine = header.offsetHeight + 1
      const index = sections.findLastIndex(section => section && section.getBoundingClientRect().top <= readingLine)
      setActiveIndex(Math.max(0, index))

      if (!nav || !work) return
      const navBounds = nav.getBoundingClientRect()
      const workBounds = work.getBoundingClientRect()
      const navCenter = navBounds.top + navBounds.height / 2
      setNavTheme(workBounds.top <= navCenter && navCenter < workBounds.bottom ? 'dark' : 'light')
    }

    syncNavigation()
    window.addEventListener('scroll', syncNavigation, { passive: true })
    window.addEventListener('resize', syncNavigation)
    return () => {
      window.removeEventListener('scroll', syncNavigation)
      window.removeEventListener('resize', syncNavigation)
    }
  }, [useMobileMenu])

  return (
    <>
      {showSplash && <PortfolioSplash progress={journeyProgress} onDone={() => setShowSplash(false)} />}
      {useMobileMenu ? (
        <div className="mobile-site-header" data-theme={navTheme} inert={showSplash}>
          <StaggeredMenu
            className="portfolio-mobile-menu"
            items={navItems.map(({ label, href }, index) => ({
              label,
              link: href,
              current: index === activeIndex,
            }))}
            socialItems={socialItems}
            displayItemNumbering={false}
            menuButtonColor={navTheme === 'dark' ? '#f7f7f7' : '#242424'}
            openMenuButtonColor="#242424"
            colors={['#dedede', '#b8b8b8']}
            accentColor="#454545"
            isFixed
          />
        </div>
      ) : (
        <header className="site-header" inert={showSplash}>
          <GooeyNav items={navItems} activeIndex={activeIndex} theme={navTheme} />
        </header>
      )}

      <main inert={showSplash}>
        <div className="intro-stack" id="home">
          <section className="home" ref={containerRef} aria-labelledby="home-title">
            <Crosshair containerRef={containerRef} color="#18181b" opacity={0.65} gap={8} fade={0.45} />
            <div className="home-intro" ref={introRef}>
              <h1 id="home-title">
                <VariableProximity
                  label="Marc Castillo"
                  containerRef={containerRef}
                  fromFontVariationSettings="'wght' 660, 'opsz' 36"
                  toFontVariationSettings="'wght' 900, 'opsz' 40"
                  radius={100}
                  falloff="linear"
                />
              </h1>
              <p>I’m a computer science student building web and mobile apps that help businesses run day to day.</p>
              <div className="home-actions">
                <a className="home-contact" href="#contact">
                  Work with me
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 3 16 16M5 16H16V5" />
                  </svg>
                </a>
                <a
                  className="home-resume"
                  href={resumeUrl}
                  download
                  aria-label="Download résumé (PDF)"
                >
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Zm0 0v6h6M8 13h8m-8 4h6" />
                  </svg>
                  Résumé
                </a>
              </div>
            </div>
            <svg className="home-portrait-filter" width="0" height="0" aria-hidden="true">
              <filter id="portrait-smudge" x="0" y="-5%" width="165%" height="110%" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceGraphic" stdDeviation="0.1 0.002" />
                <feOffset dx="0.24" />
                <feComponentTransfer result="longTrail">
                  <feFuncA type="linear" slope="0.58" />
                </feComponentTransfer>
                <feGaussianBlur in="SourceGraphic" stdDeviation="0.038 0.001" />
                <feOffset dx="0.1" />
                <feComponentTransfer result="shortTrail">
                  <feFuncA type="linear" slope="0.72" />
                </feComponentTransfer>
                <feMerge>
                  <feMergeNode in="longTrail" />
                  <feMergeNode in="shortTrail" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </svg>
            <div className="home-portrait" role="img" aria-label="Marc Castillo seated">
              <DitherVeil
                src={portraitSrc}
                inkColor="#18181b"
                paperColor="#ffffff"
                rimColor="#7c3aed"
                fit="contain"
                pattern="bayer"
                palette="duotone"
                pixelSize={1}
                levels={5}
                contrast={1.75}
                brightness={0}
                revealRadius={170}
                softness={0.6}
                linger={1.6}
                rim={0}
                reverse={false}
                wander={false}
                clickBurst
                preserveAlpha
              />
              <img src={portraitSrc} alt="" width={1086} height={1448} />
            </div>
            <DraftingForeground />
          </section>

          <WorkSection lenisRef={lenisRef} compact={useMobileMenu} />
        </div>

        <AboutSection />
        <PortfolioExperience onProgress={updateJourneyProgress} />

        {showTestimonials && <TestimonialsSection compact={useMobileMenu} />}

        <section className="contact-section" id="contact" aria-labelledby="contact-title" data-journey-transition={!showTestimonials || undefined}>
          <div className="journey-transition-track">
            <div className="contact-stage journey-transition-stage">
              <div className="contact-grid">
                <div className="contact-main">
                  <h2 id="contact-title">Have a project<br />in mind?</h2>
                  <div className="contact-message">
                    <p>Tell me what you’re building and where you could use a hand.</p>
                    <a className="contact-action" href={linkedInProfileUrl} target="_blank" rel="noopener noreferrer">
                      <strong>Message me on LinkedIn</strong>
                      <span className="contact-action-arrow" aria-hidden="true">↗</span>
                    </a>
                    <a className="contact-action" href={`mailto:${contactEmail}`}>
                      <span>{contactEmail}</span>
                      <span className="contact-action-arrow" aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
                <div className="contact-directory">
                  <nav aria-label="Portfolio links">
                    {navItems.filter(({ href }) => href !== '#contact').map(({ label, href }) => (
                      <a key={href} href={href}>{label}</a>
                    ))}
                  </nav>
                  <div>
                    <a href={githubProfileUrl} target="_blank" rel="noopener noreferrer">
                      GitHub <span aria-hidden="true">↗</span>
                    </a>
                    <a href={resumeUrl} download aria-label="Download résumé (PDF)">
                      Résumé <span aria-hidden="true">↓</span>
                    </a>
                    <a href={facebookProfileUrl} target="_blank" rel="noopener noreferrer">
                      Facebook <span aria-hidden="true">↗</span>
                    </a>
                    <a href={import.meta.env.BASE_URL + 'models/journey/credits.txt'}>Model attributions</a>
                  </div>
                </div>
                <p className="contact-signature" aria-hidden="true">Marc Castillo</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

const ShaderPreview = lazy(() => import('./components/ShaderPreview/ShaderPreview'))
const PaperPlane = lazy(() => import('./components/PaperPlane'))
const PaperArchitecture = lazy(() => import('./components/PaperArchitecture'))

export default function App() {
  if (window.location.pathname === '/paper-city') {
    return <Suspense fallback={<p role="status">Loading paper city…</p>}><PaperArchitecture /></Suspense>
  }
  if (window.location.pathname === '/paper-plane') {
    return <Suspense fallback={<p role="status">Loading paper plane…</p>}><PaperPlane /></Suspense>
  }
  if (new URLSearchParams(window.location.search).get('shader') !== '1') return <Portfolio />

  return (
    <Suspense fallback={<p role="status">Loading shader preview…</p>}>
      <ShaderPreview />
    </Suspense>
  )
}
