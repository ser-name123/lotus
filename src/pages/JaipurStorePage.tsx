import {
  useEffect,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { fetchSiteSettings, type DbSiteSettings } from '../lib/db'

const IN_STORE_SERVICES = [
  'Personalise / Customise',
  'Refresh / Repair',
  'Book Your Appointment',
  'Reserve in Store',
  'Co-creation',
  'Gift Cards',
  'Gift Pack',
  'Tourist Shipping',
  'Private Shopping',
  'Private Previews & Early Access',
  'Concierge for Local Deliveries',
  'Host Your Event With Us',
  'Chai espresso and books',
]

const WHAT_TO_BUY = [
  'Womens wear',
  'Mens wear',
  'Textiles',
  'Home',
  'Ceramics',
  'Jewellery',
  'Furniture on order',
]

interface JaipurStorePageProps {
  onNavigate: (path: string) => void
}

export function JaipurStorePage({ onNavigate }: JaipurStorePageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const [siteSettings, setSiteSettings] = useState<DbSiteSettings | null>(null)
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    fetchSiteSettings().then((row) => {
      if (row) setSiteSettings(row)
    })
  }, [])

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleMoreInfoClick = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    onNavigate('/in-store-services')
  }

  return (
    <main className="store-page" ref={pageRef}>
      {/* Section 1: Page Title Banner */}
      <section className="store-banner" aria-label="Jaipur Store header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-light">JAIPUR </span>
            <span className="store-title-thin">STORE</span>
          </h1>
        </div>

        <div
          className="store-meta"
          aria-label="Store details"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-regular">
            FLAGSHIP STORE / DREAM COME TRUE
          </span>
          <span className="store-meta-regular store-meta-date">090825</span>
        </div>
      </section>

      {/* Section 2: Entrance Photo + Editorial Story Split */}
      <section className="store-story-section">
        <div className="store-photo-col" data-reveal="curtain">
          <img
            src="/assets/jaipur-store.jpg"
            alt="Lotus Veda Jaipur flagship store entrance"
            className="store-entrance-img"
            loading="eager"
          />
        </div>

        <div className="store-copy-col">
          <div className="store-copy-main">
            <p
              className="store-paragraph"
              data-reveal
              style={{ '--reveal-delay': '60ms' } as CSSProperties}
            >
              When Lotus Veda started, it began as a textile house, and clothing
              was a passion project. Over time, as we explored and evolved, that
              dream grew — opened our very first flagship store in August 2025
              in jaipur.
            </p>

            <p
              className="store-highlight"
              data-reveal
              style={{ '--reveal-delay': '120ms' } as CSSProperties}
            >
              Filled with handmade pieces, stories, and lots of love.
            </p>

            <div className="store-paragraphs-group">
              <p
                className="store-paragraph"
                data-reveal
                style={{ '--reveal-delay': '40ms' } as CSSProperties}
              >
                Lotus Veda is more than a retail space. It is a place to slow
                down, see how things are made, and feel the care behind them.
                The store reflects the same values as the work itself: natural
                materials and honest craft.
              </p>

              <p
                className="store-subheading"
                data-reveal
                style={{ '--reveal-delay': '60ms' } as CSSProperties}
              >
                Architecture of the Store:
              </p>

              <p
                className="store-paragraph"
                data-reveal
                style={{ '--reveal-delay': '90ms' } as CSSProperties}
              >
                When we began, we wanted the store to be simple and minimal, so
                we took the ashram as our inspiration. We tried to keep
                everything as natural and locally sourced as possible.
              </p>

              <p
                className="store-paragraph"
                data-reveal
                style={{ '--reveal-delay': '130ms' } as CSSProperties}
              >
                The floor is autumn-brown sandstone, and the walls are finished
                in chemical-free lime wash. The furniture is made of pure wood,
                and every handle and knob is specially designed in brass. Bamboo
                hangers with brass hooks, cotton-silk handloom curtains and
                handwoven carpets add texture, while Araish lamps fill the space
                with a warm, soft light.
              </p>

              <p
                className="store-paragraph"
                data-reveal
                style={{ '--reveal-delay': '170ms' } as CSSProperties}
              >
                The design is minimal, so the craft stays in focus. A library
                invites visitors to sit and read, and a loom installed in the
                store is used for workshops, where guests can experience weaving
                for themselves. Outside, a documentary about the process behind
                our work is projected onto the wall, so passers-by can watch it
                even before they step inside.
              </p>

              <p
                className="store-paragraph"
                data-reveal
                style={{ '--reveal-delay': '190ms' } as CSSProperties}
              >
                A space rooted in craftsmanship, community and stories.
              </p>
            </div>
          </div>

          <div
            className="store-closing-group"
            data-reveal
            style={{ '--reveal-delay': '100ms' } as CSSProperties}
          >
            <p className="store-closing-subline">
              We would love to meet you and host you whenever you are in town.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: 3-Column Store Info, What You Can Buy & In-Store Services */}
      <section className="store-info-section store-info-section--three">
        <div className="store-info-col" data-reveal>
          <h2 className="store-info-heading">ADDRESS</h2>

          <address className="store-address">
            <p>
              {siteSettings?.store_address ||
                '3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur, Rajasthan 302005'}
            </p>
            {!siteSettings?.store_address && <p>India</p>}
          </address>

          <div className="store-directions-wrap">
            <a
              href={
                siteSettings?.maps_url ||
                'https://maps.app.goo.gl/M14gaZujfKJy4mev7?g_st=ic'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="click-here-link"
              data-text="CLICK HERE FOR DIRECTIONS"
            >
              CLICK HERE FOR DIRECTIONS
            </a>
          </div>

          <div className="store-contact-block">
            <p className="store-contact-row">
              Phone:{' '}
              <a
                href={`tel:${(siteSettings?.phone || '+919897670989').replace(/\s+/g, '')}`}
                className="store-contact-link"
              >
                {siteSettings?.phone || '+91 9897670989'}
              </a>
            </p>
            <p className="store-contact-row">
              Email:{' '}
              <a
                href={`mailto:${siteSettings?.email || 'lotus.veda@yahoo.com'}`}
                className="store-contact-link"
              >
                {siteSettings?.email || 'lotus.veda@yahoo.com'}
              </a>
            </p>
            <p className="store-contact-row">
              Opening hours: All days ,{' '}
              {siteSettings?.store_hours || '10.00am - 8.00pm'}
            </p>
          </div>
        </div>

        <div className="store-info-col">
          <h2 className="store-info-heading" data-reveal>
            WHAT YOU CAN BUY IN THE STORE
          </h2>

          <ul className="store-services-list" data-reveal="cascade">
            {WHAT_TO_BUY.map((item, index) => (
              <li
                key={item}
                className="store-service-item"
                style={{ '--item-index': index } as CSSProperties}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="store-info-col">
          <h2 className="store-info-heading" data-reveal>
            IN STORE : EXPERIENCE/ SERVICES
          </h2>

          <ul className="store-services-list" data-reveal="cascade">
            {IN_STORE_SERVICES.map((service, index) => (
              <li
                key={service}
                className="store-service-item"
                style={{ '--item-index': index } as CSSProperties}
              >
                {service}
              </li>
            ))}
          </ul>

          <div
            className="store-accessibility"
            aria-label="Accessibility"
            data-reveal
          >
            <p>Wheelchair friendly</p>
          </div>

          <div className="store-more-wrap" data-reveal>
            <a
              href="/in-store-services"
              className="click-here-link"
              data-text="FOR MORE INFORMATION CLICK HERE"
              onClick={handleMoreInfoClick}
            >
              FOR MORE INFORMATION CLICK HERE
            </a>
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
