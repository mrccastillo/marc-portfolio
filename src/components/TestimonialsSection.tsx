import videoCard from '../assets/testimonial-video.svg'
import FlexCarousel from './FlexCarousel/FlexCarousel.jsx'
import './TestimonialsSection.css'

function sampleQuote(lines: string[], role: string) {
  const quote = lines.map((line, index) => `<tspan x="35" dy="${index ? 29 : 0}">${line}</tspan>`).join('')
  const artwork = `<svg xmlns="http://www.w3.org/2000/svg" width="336" height="448" viewBox="0 0 336 448">
    <rect width="336" height="448" fill="#fff"/>
    <circle cx="59" cy="59" r="24" fill="#e6e6e9"/>
    <g font-family="Roboto Flex, system-ui, sans-serif">
      <text x="96" y="64" fill="#54545e" font-size="15">Sample testimonial</text>
      <text x="35" y="126" fill="#18181b" font-size="21">${quote}</text>
      <text x="35" y="410" fill="#54545e" font-size="17">${role}</text>
    </g>
  </svg>`

  return {
    src: `data:image/svg+xml,${encodeURIComponent(artwork)}`,
    alt: `Sample testimonial from a ${role.toLowerCase()}. ${lines.join(' ')}`,
    quote: lines.join(' '),
    role,
  }
}

const items = [
  sampleQuote([
    '“Marc kept us in the loop',
    'and made it easy to',
    'review each update.”',
  ], 'Project collaborator'),
  { src: videoCard, alt: 'Sample video testimonial placeholder' },
  sampleQuote([
    '“Marc turned our rough',
    'notes into a tool the team',
    'could use right away.”',
  ], 'Client team member'),
  sampleQuote([
    '“Marc explained the',
    'trade-offs and helped us',
    'decide what to build first.”',
  ], 'Product teammate'),
]

export default function TestimonialsSection({ compact }: { compact: boolean }) {
  return (
    <section className="testimonials-section" id="testimonials" aria-labelledby="testimonials-title" data-journey-transition>
      <div className="journey-transition-track">
        <div className="testimonials-stage journey-transition-stage">
          <header className="testimonials-heading">
            <h2 id="testimonials-title">What it’s like to<br />work with me.</h2>
          </header>

          {compact ? (
            <div className="testimonials-mobile" role="region" aria-label="Testimonials" tabIndex={0} data-lenis-prevent-horizontal>
              {items.map(item => 'quote' in item ? (
                <figure key={item.alt} className="testimonials-card">
                  <span className="testimonials-sample-label">Sample testimonial</span>
                  <blockquote>{item.quote}</blockquote>
                  <figcaption>{item.role}</figcaption>
                </figure>
              ) : (
                <figure key={item.alt} className="testimonials-card testimonials-video">
                  <img src={item.src} alt={item.alt} width={336} height={448} />
                </figure>
              ))}
            </div>
          ) : (
            <div className="testimonials-carousel" data-lenis-prevent-horizontal>
              <FlexCarousel
                items={items}
                preset="liquid"
                intro="none"
                cardHeight={0.75}
                gap={16}
                radius={18}
                imageZoom={1}
                bend={0.16}
                dispersion={0.15}
                squeeze={0.08}
                focusOnClick
                captions={false}
                captureWheel={false}
                ariaLabel="Testimonials"
                fallback={
                  <div className="testimonials-scroll" role="region" aria-label="Testimonials" tabIndex={0}>
                    {items.map(({ src, alt }) => (
                      <img key={alt} src={src} alt={alt} width={336} height={448} />
                    ))}
                  </div>
                }
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
