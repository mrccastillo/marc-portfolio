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
import { destinations, hackathonPhotos, itinerary, smooth } from './destinations'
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
      <h3 className={overlay ? 'journey-display' : 'journey-caption'}>{stop.label}</h3>
      {stop.story && <div className="journey-copy"><p className="journey-story">{stop.story}</p></div>}
      {stop.id === 'demo' && !overlay && (
        <div className="journey-reader-photos">
          {hackathonPhotos.map(photo => (
            <img key={photo.src} src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" style={{ rotate: `${photo.rotation ?? 0}deg` }} />
          ))}
        </div>
      )}
    </article>
  )
}

export default function PortfolioExperience({ onProgress }: { onProgress: (progress: number) => void }) {
  const section = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [signal] = useState(() => new JourneyScroll())
  const [failed, setFailed] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [note, setNote] = useState(-1)
  const reduce = useMedia(reduced),
    compact = useMedia(narrow)
  const staticMode = reduce || failed
  const fail = useCallback(() => setFailed(true), [])
  const ready = useCallback(() => setSceneReady(true), [])

  useEffect(() => {
    if (staticMode || sceneReady) {
      onProgress(100)
      return
    }
    // A stalled load should reveal the readable journey, never an empty canvas.
    const timeout = window.setTimeout(fail, 30_000)
    return () => window.clearTimeout(timeout)
  }, [staticMode, sceneReady, onProgress, fail])

  useEffect(() => {
    const root = section.current,
      sticky = stage.current
    if (!root || !sticky || staticMode) return
    const nextSection = document.querySelector<HTMLElement>('[data-journey-transition]')
    let frame = 0,
      visible = false
    const update = () => {
      frame = 0
      const rect = root.getBoundingClientRect()
      const stageHeight = sticky.clientHeight
      const openingProgress = Math.max(0, Math.min(1, -rect.top / Math.max(1, stageHeight)))
      const tourDistance = Math.max(1, rect.height - 3 * stageHeight)
      const tourScroll = -rect.top - stageHeight
      const p = Math.max(0, Math.min(1, tourScroll / tourDistance))
      const exit = Math.max(0, Math.min(1, (tourScroll - tourDistance) / Math.max(1, stageHeight)))
      signal.seek(p, openingProgress, exit)

      const stop = itinerary(p)
      sticky.style.setProperty('--board-opacity', String(1 - smooth((exit - 0.76) / 0.24)))
      // The board is fully white when its last pinned viewport starts to leave.
      // Drive the next section from the same live bounds, including after a layout shift.
      const reveal = exit === 1 ? smooth((stageHeight - rect.bottom) / (0.85 * stageHeight)) : 0
      nextSection?.style.setProperty('--journey-reveal', String(reveal))
      nextSection?.toggleAttribute('data-journey-finished', reveal > 0)
      sticky.style.setProperty('--note-opacity', String(stop.opacity * (1 - smooth(exit / 0.22))))
      setNote(exit >= 0.22 ? -1 : stop.note)
    }
    const schedule = () => {
      if (visible && !frame) frame = requestAnimationFrame(update)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        schedule()
      } else if (entry.boundingClientRect.bottom < 0) {
        // A restored scroll position can land beyond the observer margin.
        update()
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
      nextSection?.style.removeProperty('--journey-reveal')
      nextSection?.removeAttribute('data-journey-finished')
    }
  }, [staticMode, fail, signal])
  return (
    <section className="scroll-title-section" id="paper-journey" aria-labelledby="journey-title">
      <ScrollTitleCover id="journey-title" tech>{'Tracing my\nown path'}</ScrollTitleCover>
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
              <SceneBoundary onFailure={fail}>
                <Suspense fallback={null}>
                  <Scene compact={compact} signal={signal} onProgress={onProgress} onReady={ready} onFailure={fail} />
                </Suspense>
              </SceneBoundary>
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
    </section>
  )
}
