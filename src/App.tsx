import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import DitherVeil from './components/DitherVeil/DitherVeil.jsx'
import GooeyNav from './components/GooeyNav/GooeyNav.jsx'
import StaggeredMenu from './components/StaggeredMenu/StaggeredMenu.jsx'
import VariableProximity from './components/VariableProximity/VariableProximity'
import WorkSection from './components/WorkSection'

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

const githubProfileUrl = 'https://github.com/mrccastillo'

const socialItems = [
  { label: 'GitHub', link: githubProfileUrl },
  { label: 'LinkedIn', link: 'https://www.linkedin.com/in/mrccastillo/' },
]

const mobileNavQuery = '(width < 768px)'
const portraitSrc = `${import.meta.env.BASE_URL}me_sample.png`

function subscribeToMobileNav(onChange: () => void) {
  const media = window.matchMedia(mobileNavQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function isMobileNav() {
  return window.matchMedia(mobileNavQuery).matches
}

function getActiveIndex() {
  return Math.max(0, navItems.findIndex(({ href }) => href === window.location.hash))
}

function App() {
  const containerRef = useRef<HTMLElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const [activeIndex, setActiveIndex] = useState(getActiveIndex)
  const useMobileMenu = useSyncExternalStore(subscribeToMobileNav, isMobileNav)

  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      virtualScroll: ({ event }) => !event.defaultPrevented,
      prevent: element => element.classList.contains('staggered-menu-panel'),
    })
    lenisRef.current = lenis

    function syncNavigation() {
      setActiveIndex(getActiveIndex())
    }

    function releaseScrollForAnchor(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (event.target instanceof Element && event.target.closest('a[href^="#"]')) {
        lenis.scrollTo(window.scrollY, { immediate: true })
      }
    }

    document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
    window.addEventListener('hashchange', syncNavigation)
    window.addEventListener('click', releaseScrollForAnchor, true)
    return () => {
      window.removeEventListener('hashchange', syncNavigation)
      window.removeEventListener('click', releaseScrollForAnchor, true)
      lenisRef.current = null
      lenis.destroy()
    }
  }, [])

  return (
    <>
      {useMobileMenu ? (
        <div className="mobile-site-header">
          <StaggeredMenu
            className="portfolio-mobile-menu"
            items={navItems.map(({ label, href }, index) => ({
              label,
              link: href,
              current: index === activeIndex,
            }))}
            socialItems={socialItems}
            displayItemNumbering={false}
            menuButtonColor="#242424"
            openMenuButtonColor="#242424"
            colors={['#dedede', '#b8b8b8']}
            accentColor="#454545"
            isFixed
          />
        </div>
      ) : (
        <header className="site-header">
          <GooeyNav items={navItems} activeIndex={activeIndex} theme="light" />
        </header>
      )}

      <main>
        <div className="intro-stack" id="home">
          <section className="home" ref={containerRef} aria-labelledby="home-title">
            <div className="home-intro">
              <h1 id="home-title">
                <VariableProximity
                  label="Marc Castillo"
                  containerRef={containerRef}
                  fromFontVariationSettings="'wght' 500, 'opsz' 14"
                  toFontVariationSettings="'wght' 900, 'opsz' 40"
                  radius={100}
                  falloff="linear"
                />
              </h1>
              <p>I’m a full-stack developer and computer science student. I build web and mobile apps that help businesses run day to day.</p>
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
          </section>

          <WorkSection lenisRef={lenisRef} githubProfileUrl={githubProfileUrl} />
        </div>

        <section className="portfolio-section" id="about" aria-labelledby="about-title">
          <h2 id="about-title">About</h2>
          <p>I’m a full-stack developer who builds websites and mobile apps.</p>
        </section>

        <section className="portfolio-section" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Contact</h2>
          <a href="https://www.linkedin.com/in/mrccastillo/">Connect with me on LinkedIn</a>
        </section>
      </main>
    </>
  )
}

export default App
