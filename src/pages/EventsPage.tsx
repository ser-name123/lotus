import { useEffect, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { UPCOMING_EVENTS } from '../data/events'

const PAST_EVENTS = [
  {
    id: 'past-1',
    image: '/assets/event-past-1.jpg',
    imageAlt: 'Slow stitch workshop with Kate Cunich at Lotus Veda',
    title: 'SLOW STITCH WITH KATE CUNICH:',
    date: '12.12.2026',
    cta: 'CLICK HERE TO SEE THE EXPERIENCE',
    objectPosition: 'center 70%',
  },
  {
    id: 'past-2',
    image: '/assets/event-past-2.png',
    imageAlt: 'Indigo dyed thread bobbins in brass bowl atop textile books',
    title: 'SLOW STITCH WITH KATE CUNICH:',
    date: '12.12.2026',
    cta: 'CLICK HERE TO SEE THE EXPERIENCE',
    objectPosition: 'center center',
  },
  {
    id: 'past-3',
    image: '/assets/event-past-1.jpg',
    imageAlt: 'Slow stitch textile session at Lotus Veda workshop room',
    title: 'SLOW STITCH WITH KATE CUNICH:',
    date: '12.12.2026',
    cta: 'CLICK HERE TO SEE THE EXPERIENCE',
    objectPosition: 'center 70%',
  },
]

interface EventsPageProps {
  onNavigate: (path: string) => void
}

export function EventsPage({ onNavigate }: EventsPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleRegisterClick = (
    e: ReactMouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => {
    e.preventDefault()
    onNavigate(`/events/${slug}`)
  }

  return (
    <main className="events-page" ref={pageRef}>
      {/* Section 1: Page Title Banner */}
      <section className="store-banner" aria-label="Events header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-thin">EVENT </span>
            <span className="store-title-light">CALENDAR</span>
          </h1>
        </div>

        <div
          className="store-meta"
          aria-label="Events categories"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-light">
            {'Workshops | Exhibitions |  मुलाकातें'}
          </span>
        </div>
      </section>

      {/* Section 2: Editorial Intro & Upcoming Events Heading */}
      <section className="events-intro-section">
        <div className="events-intro-copy" data-reveal>
          <p className="events-intro-paragraph">
            Lotus Veda - hosts - collaborates with people for various workshops
            and
            <br />
            lets get together - connect and have fun.
          </p>
          <p className="events-intro-paragraph">
            Lotus Veda is (also) a community space that hosts and collaborates
            with people to bring a variety of workshops to life. Whether
            you&apos;re looking to learn something new, share your own craft, or
            simply meet like-minded souls, it&apos;s a place built on connection
            and creativity. So come along, get together, connect, and have fun
            with us over a cup of chai and mithai
          </p>
        </div>

        <h2
          className="events-section-heading"
          data-reveal
          style={{ '--reveal-delay': '80ms' } as CSSProperties}
        >
          UPCOMING EVENTS
        </h2>
      </section>

      {/* Section 3: Upcoming Events Stacked Editorial Rows */}
      <section className="events-upcoming-section" aria-label="Upcoming events">
        {UPCOMING_EVENTS.map((event) => (
          <article key={event.id} className="event-upcoming-row">
            <div className="event-upcoming-photo" data-reveal="curtain">
              <img
                src={event.image}
                alt={event.imageAlt}
                className="event-upcoming-img"
                loading="lazy"
              />
            </div>

            <div className="event-upcoming-content" data-reveal>
              <div className="event-upcoming-details">
                <h3 className="event-upcoming-title">{event.cardTitle}</h3>

                <div className="event-upcoming-bullets">
                  {event.bullets.map((line) => (
                    <p key={line} className="event-upcoming-bullet">
                      {line}
                    </p>
                  ))}
                </div>

                <p className="event-upcoming-schedule">{event.schedule}</p>
              </div>

              <div className="event-upcoming-cta-wrap">
                <a
                  href={`/events/${event.slug}`}
                  className="event-register-link"
                  onClick={(e) => handleRegisterClick(e, event.slug)}
                >
                  {event.cta}
                </a>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Section 4: Past Events 3-Column Grid */}
      <section className="events-past-section" aria-label="Past events">
        <div className="events-past-header" data-reveal>
          <h2 className="events-section-heading events-section-heading--past">
            PAST EVENTS
          </h2>
        </div>

        <div className="events-past-grid">
          {PAST_EVENTS.map((event, index) => (
            <article
              key={event.id}
              className="event-past-card"
              data-reveal
              style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
            >
              <div className="event-past-photo">
                <img
                  src={event.image}
                  alt={event.imageAlt}
                  className="event-past-img"
                  style={{ objectPosition: event.objectPosition }}
                  loading="lazy"
                />
              </div>

              <div className="event-past-meta">
                <h3 className="event-past-title">{event.title}</h3>
                <span className="event-past-date">{event.date}</span>
              </div>

              <div className="event-past-cta-wrap">
                <a href="#experience" className="event-experience-link">
                  {event.cta}
                </a>
              </div>
            </article>
          ))}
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
