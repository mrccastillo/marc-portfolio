import {
  Component,
  Suspense,
  lazy,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { ReactNode } from 'react'
import ScrollTitleCover from '../ScrollFloat/ScrollTitleCover'
import { JourneyScroll } from './scroll'
import { destinations, hackathonPhotos, itinerary } from './destinations'
import type { Destination } from './destinations'
import './journey.css'

const Scene = memo(lazy(() => import('./JourneyScene')))
const reduced = '(prefers-reduced-motion: reduce), (max-height: 470px)'
const narrow = '(max-width: 740px)'
function useMedia(query: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const media = matchMedia(query)
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => false,
  )
}

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFailure()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function FieldNote({ stop, overlay = false }: { stop: Destination; overlay?: boolean }) {
  return (
    <article className="journey-note">
      {overlay && <h3 className="journey-display">{stop.label}</h3>}
      <div className="journey-copy">
        <p className="journey-period">{stop.period}</p>
        {overlay ? stop.label !== stop.title && <p className="journey-caption">{stop.title}</p> : <h3>{stop.title}</h3>}
        {stop.story && <p className="journey-story">{stop.story}</p>}
        {stop.id === 'demo' && !overlay && (
          <div className="journey-reader-photos">
            {hackathonPhotos.map(photo => <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" />)}
          </div>
        )}
      </div>
    </article>
  )
}

export default function PortfolioExperience() {
  const section = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [signal] = useState(() => new JourneyScroll())
  const [entered, setEntered] = useState(false)
  const [failed, setFailed] = useState(false)
  const [note, setNote] = useState(-1)
  const reduce = useMedia(reduced),
    compact = useMedia(narrow)
  const staticMode = reduce || failed
  const fail = useCallback(() => setFailed(true), [])

  useEffect(() => {
    const root = section.current,
      sticky = stage.current
    if (!root || !sticky || staticMode) return
    let frame = 0,
      visible = false
    const update = () => {
      frame = 0
      const rect = root.getBoundingClientRect()
      const stageHeight = sticky.clientHeight
      const openingProgress = Math.max(0, Math.min(1, -rect.top / Math.max(1, stageHeight)))
      const p = Math.max(0, Math.min(1, (-rect.top - stageHeight) / Math.max(1, rect.height - 2 * stageHeight)))
      signal.seek(p, openingProgress)

      const stop = itinerary(p)
      sticky.style.setProperty('--note-opacity', String(stop.opacity))
      setNote(stop.note)
    }
    const schedule = () => {
      if (visible && !frame) frame = requestAnimationFrame(update)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        setEntered(true)
        schedule()
      }
    }, { rootMargin: '80% 0px' })
    observer.observe(root)
    const resize = new ResizeObserver(schedule)
    resize.observe(root)
    resize.observe(sticky)
    sticky.addEventListener('webglcontextlost', fail, true)
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      observer.disconnect()
      resize.disconnect()
      sticky.removeEventListener('webglcontextlost', fail, true)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
    }
  }, [staticMode, fail, signal])
  return (
    <section className="scroll-title-section" id="paper-journey" aria-labelledby="journey-title">
      <ScrollTitleCover id="journey-title">{'Tracing my\nown path'}</ScrollTitleCover>
      <div ref={section} className={'architecture-journey' + (staticMode ? ' architecture-journey--reading' : '')}>
        {staticMode ? (
          <div className="journey-reader">
            {destinations.map((stop) => (
              <FieldNote key={stop.id} stop={stop} />
            ))}
          </div>
        ) : (
          <div className="journey-stage" ref={stage}>
            <div className="journey-canvas">
              {entered && (
                <SceneBoundary onFailure={fail}>
                  <Suspense fallback={null}>
                    <Scene compact={compact} signal={signal} />
                  </Suspense>
                </SceneBoundary>
              )}
            </div>
            {note >= 0 && destinations[note].id === 'demo' && (
              <p className="journey-sr-only">Hackathon photo slideshow. {destinations[note].period}. {hackathonPhotos.map(photo => photo.alt).join(' ')}</p>
            )}
            {note >= 0 && destinations[note].id !== 'demo' && (
              <div className="journey-annotation">
                <FieldNote stop={destinations[note]} overlay />
              </div>
            )}
          </div>
        )}
      </div>
      <footer className="journey-credits">
        <a href={import.meta.env.BASE_URL + 'models/journey/credits.txt'}>3D model credits</a>
      </footer>
    </section>
  )
}
