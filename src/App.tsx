import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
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

const socialItems = [
  { label: 'GitHub', link: 'https://github.com/mrccastillo' },
  { label: 'LinkedIn', link: 'https://www.linkedin.com/in/mrccastillo/' },
]

const mobileNavQuery = '(width < 768px)'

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
  const [activeIndex, setActiveIndex] = useState(getActiveIndex)
  const useMobileMenu = useSyncExternalStore(subscribeToMobileNav, isMobileNav)

  useEffect(() => {
    function syncNavigation() {
      setActiveIndex(getActiveIndex())
    }

    document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
    window.addEventListener('hashchange', syncNavigation)
    return () => window.removeEventListener('hashchange', syncNavigation)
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
        <section className="home" id="home" ref={containerRef} aria-labelledby="home-title">
          <h1 id="home-title">
            <VariableProximity
              label="Marc Castillo"
              containerRef={containerRef}
              fromFontVariationSettings="'wght' 400, 'opsz' 14"
              toFontVariationSettings="'wght' 900, 'opsz' 40"
              radius={100}
              falloff="linear"
            />
          </h1>
        </section>

        <WorkSection />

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
