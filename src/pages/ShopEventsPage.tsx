import {
  useEffect,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { UPCOMING_EVENTS, type UpcomingEventItem } from '../data/events'
import { fetchEvents } from '../lib/db'

interface ShopEventsPageProps {
  onNavigate: (path: string) => void
}

export function ShopEventsPage({ onNavigate }: ShopEventsPageProps) {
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
    <main className="events-page events-page--shop" ref={pageRef}>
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

      {/* Section 2: Editorial Intro (No "UPCOMING EVENTS" heading) */}
      <section className="events-intro-section events-intro-section--shop">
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
      </section>

      {/* Section 3: Active Event Only (No Past Events section) */}
      <section
        className="events-upcoming-section events-upcoming-section--shop"
        aria-label="Active events"
      >
        {upcomingEvents.map((event) => (
          <article key={event.id} className="event-upcoming-row">
            <div className="event-upcoming-photo" data-reveal="curtain">
              <img
                src={event.image}
                alt={event.imageAlt}
                className="event-upcoming-img"
                loading="eager"
              />
            </div>

            <div className="event-upcoming-content" data-reveal>
              <div className="event-upcoming-details">
                <h2 className="event-upcoming-title">{event.cardTitle}</h2>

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
