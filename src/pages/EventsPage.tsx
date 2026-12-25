import {
  useEffect,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { UPCOMING_EVENTS, type UpcomingEventItem } from '../data/events'
import { fetchEvents } from '../lib/db'

interface EventsPageProps {
  onNavigate: (path: string) => void
}

export function EventsPage({ onNavigate }: EventsPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const [upcomingEvents, setUpcomingEvents] =
    useState<UpcomingEventItem[]>(UPCOMING_EVENTS)
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    fetchEvents().then((rows) => {
      if (!rows) return
      const active = rows
        .filter((r) => r.status === 'upcoming')
        .map((r) => ({
          id: r.id,
          slug: r.slug,
          image: r.image_url,
          imageAlt: r.image_alt || r.title,
          cardTitle: r.card_title,
          title: r.title,
          priceInr: r.price_inr,
          taxNote: r.tax_note,
          bullets: r.bullets,
          dateRange: r.date_range,
          timeRange: r.time_range,
          sessions: r.sessions,
          duration: r.duration,
          venue: r.venue,
          whatToBring: r.what_to_bring,
          cta: r.cta_label,
          description: r.description,
        }))
      if (active.length > 0) setUpcomingEvents(active)
    })
  }, [])

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleRoute = (e: ReactMouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault()
    onNavigate(path)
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
            Lotus Veda is also a community space that hosts and collaborates
            with artists to bring a variety of workshops, music, art,
            exhibitions and events to life. Whether you&apos;re looking to learn
            something new, share your own craft, or simply meet like-minded
            souls, it&apos;s a space to get together, connect, and have fun and
            learn with us over a cup of chai or espresso and some Indian
            mithais.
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

      {/* Section 3: Finalized Single Upcoming Event Row */}
      <section className="events-upcoming-section" aria-label="Upcoming events">
        {upcomingEvents.map((event) => (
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

                <div className="event-upcoming-schedule">
                  <p>{event.dateRange}</p>
                  <p>{event.timeRange}</p>
                </div>
              </div>

              <div className="event-upcoming-cta-wrap">
                <a
                  href={`/events/${event.slug}`}
                  className="click-here-link"
                  data-text={event.cta}
                  onClick={(e) => handleRoute(e, `/events/${event.slug}`)}
                >
                  {event.cta}
                </a>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Section 4: Past Events — Single Card in 3-Column Hairline Grid */}
      <section className="events-past-section" aria-label="Past events">
        <div className="events-past-header" data-reveal>
          <h2 className="events-section-heading events-section-heading--past">
            PAST EVENTS
          </h2>
        </div>

        <div className="events-past-grid">
          <article className="event-past-card" data-reveal>
            <div className="event-past-photo">
              <img
                src="/assets/event-past-1.jpg"
                alt="Slow stitch workshop with Kate Cunich at Lotus Veda"
                className="event-past-img"
                style={{ objectPosition: 'center 70%' }}
                loading="lazy"
              />
            </div>

            <div className="event-past-meta">
              <h3 className="event-past-title">
                SLOW STITCH WITH KATE CUNICH:
              </h3>
              <span className="event-past-date">12.12.2026</span>
            </div>

            <p className="event-past-excerpt">
              The art of slow hand embroidery with handwoven textiles and cotton
              threads
            </p>

            <div className="event-past-cta-wrap">
              <a
                href="/events/experience"
                className="click-here-link"
                data-text="CLICK HERE TO SEE THE EXPERIENCE"
                onClick={(e) => handleRoute(e, '/events/experience')}
              >
                CLICK HERE TO SEE THE EXPERIENCE
              </a>
            </div>
          </article>

          <div className="event-past-card event-past-card--empty" aria-hidden="true" />
          <div className="event-past-card event-past-card--empty" aria-hidden="true" />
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
