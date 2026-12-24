import { useEffect, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'

const WORKSHOP_GALLERY = [
  { id: 'exp-01', src: '/assets/experience/exp-01.jpg', alt: 'Slow stitch workshop moment 1' },
  { id: 'exp-02', src: '/assets/experience/exp-02.jpg', alt: 'Slow stitch workshop moment 2' },
  { id: 'exp-03', src: '/assets/experience/exp-03.jpg', alt: 'Slow stitch workshop moment 3' },
  { id: 'exp-04', src: '/assets/experience/exp-04.jpg', alt: 'Slow stitch workshop moment 4' },
  { id: 'exp-05', src: '/assets/experience/exp-05.jpg', alt: 'Slow stitch workshop moment 5' },
  { id: 'exp-06', src: '/assets/experience/exp-06.jpg', alt: 'Slow stitch workshop moment 6' },
]

interface EventExperiencePageProps {
  onNavigate: (path: string) => void
}

export function EventExperiencePage({ onNavigate }: EventExperiencePageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleBack = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    onNavigate('/events')
  }

  return (
    <main className="experience-page" ref={pageRef}>
      {/* Section 1: EVENT EXPERIENCE Title Banner */}
      <section className="store-banner" aria-label="Event Experience header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-thin">EVENT </span>
            <span className="store-title-light">EXPERIENCE</span>
          </h1>
        </div>

        <div
          className="store-meta"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA EVENT EXPERIENCE</span>
          <span className="store-meta-regular store-meta-date">12.12.26</span>
        </div>
      </section>

      {/* Section 2: Subheader + Full-Width Hero Banner */}
      <section className="experience-subheader" data-reveal>
        <p className="experience-subheader-line">
          <strong className="experience-subheader-title">
            SLOW STITCH WITH KATE CUNICH:
          </strong>{' '}
          The art of slow hand embroidery with handwoven textiles and cotton
          threads
        </p>
        <a
          href="/events"
          className="register-back-link"
          data-text="BACK TO EVENT CALENDAR"
          onClick={handleBack}
        >
          BACK TO EVENT CALENDAR
        </a>
      </section>

      <section className="experience-hero-section">
        <figure className="experience-hero-frame" data-reveal="curtain">
          <img
            src="/assets/experience/exp-hero.jpg"
            alt="Guests gathered on floor gadda for Slow Stitch with Kate Cunich"
            className="experience-hero-img"
          />
        </figure>
      </section>

      {/* Section 3: Row 1 — Kate Portrait + ABOUT KATE CUNICH */}
      <section className="experience-split-section">
        <figure className="experience-portrait-col" data-reveal="curtain">
          <img
            src="/assets/experience/exp-kate.jpg"
            alt="Kate Cunich seated on cotton gadda at Lotus Veda Jaipur"
            className="experience-portrait-img"
            loading="lazy"
          />
        </figure>

        <div className="experience-copy-col" data-reveal>
          <h2 className="experience-heading">ABOUT KATE CUNICH:</h2>
          <div className="experience-paragraphs">
            <p>
              Kate Cunich, known as Kate in the Nest, is an Australian
              contemporary textile artist whose distinctive style celebrates
              colour, texture and the art of intuitive stitching.
            </p>
            <p>
              Inspired by vintage textiles, she creates whimsical floral
              compositions through fabric collage, expressive hand embroidery,
              her own hand-dyed wools and an eclectic collection of trims and
              treasures. Her signature use of three-dimensional texture brings a
              sculptural, almost painterly quality to her richly layered textile
              artworks.
            </p>
            <p>
              Her work embraces creative curiosity, the beauty of imperfection
              and the quiet joy of making by hand. Through her workshops around
              the world, Kate shares her passion for textiles, encouraging
              others to discover their own creative voice through intuitive
              stitching and artistic exploration. In 2026, Kate taught workshops
              in Australia, New Zealand, Canada and the USA.
            </p>
            <p>
              Her large-scale textile artworks have been exhibited at the
              Australasian Quilt Convention (AQC) in 2025 and the International
              Quilt Show in 2026 in Houston, USA. Her distinctive artistic
              practice was also featured in Bloom Boom!, an artist profile in
              the July/August 2026 edition of the UK&apos;s prestigious
              Embroidery magazine.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: Row 2 — 3x2 Workshop Gallery + ABOUT WORKSHOP */}
      <section className="experience-split-section experience-split-section--bottom">
        <div className="experience-gallery-grid">
          {WORKSHOP_GALLERY.map((photo, index) => (
            <figure
              key={photo.id}
              className="experience-gallery-tile"
              data-reveal
              style={{ '--reveal-delay': `${(index % 3) * 60}ms` } as CSSProperties}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                className="experience-gallery-img"
                loading="lazy"
              />
            </figure>
          ))}
        </div>

        <div className="experience-copy-col" data-reveal>
          <h2 className="experience-heading">ABOUT WORKSHOP:</h2>
          <div className="experience-paragraphs">
            <p>
              Kate Cunich, known as Kate in the Nest, is an Australian
              contemporary textile artist whose distinctive style celebrates
              colour, texture and the art of intuitive stitching.
            </p>
            <p>
              Inspired by vintage textiles, she creates whimsical floral
              compositions through fabric collage, expressive hand embroidery,
              her own hand-dyed wools and an eclectic collection of trims and
              treasures. Her signature use of three-dimensional texture brings a
              sculptural, almost painterly quality to her richly layered textile
              artworks.
            </p>
          </div>
        </div>
      </section>

      <button
        type="button"
        className={`back-to-top${showTopBtn ? ' is-visible' : ''}`}
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 13V3M8 3L3.5 7.5M8 3L12.5 7.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </main>
  )
}
