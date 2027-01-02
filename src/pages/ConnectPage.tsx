import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { fetchSiteSettings, type DbSiteSettings } from '../lib/db'

const DEFAULT_SETTINGS: DbSiteSettings = {
  id: 'default',
  store_address:
    '3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur, Rajasthan 302005 , INDIA',
  phone: '+91 9116618671',
  email: 'connect@lotusveda.in',
  store_hours: '10.00am - 8.00pm',
  call_hours: '10.00am - 6.00pm',
  maps_url: 'https://maps.app.goo.gl/M14gaZujfKJy4mev7?g_st=ic',
  hero_image_url: '/assets/hero-1.jpg',
}

export function ConnectPage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const [settings, setSettings] = useState<DbSiteSettings>(DEFAULT_SETTINGS)
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    fetchSiteSettings().then((row) => {
      if (row) setSettings(row)
    })
  }, [])

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <main className="connect-page" ref={pageRef}>
      {/* Section 1: Contact Us Title Banner */}
      <section className="store-banner" aria-label="Contact Us header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-light">Contact </span>
            <span className="store-title-thin">Us</span>
          </h1>
        </div>
      </section>

      {/* Section 2: Intro + Structured Contact Directory (Readymag /10/ Match) */}
      <section className="connect-directory" aria-label="Contact details">
        <div className="connect-column">
          {/* Intro Copy */}
          <div className="connect-body connect-intro-block" data-reveal>
            <p>
              We are committed to providing you with hassle-free customer
              service.
            </p>
            <p className="connect-subblock">
              If you have any questions about our products, events or services,
              or would like to know more about Lotus Veda, please get in touch.
              We&apos;ll be happy to connect.
            </p>
          </div>

          {/* 1. CALL Or whatsapp */}
          <article className="connect-block" data-reveal>
            <h2 className="connect-heading">CALL Or whatsapp</h2>
            <div className="connect-body">
              <p>
                <a href="tel:+919116618671" className="connect-link">
                  +91 9116618671
                </a>
                {'  /  '}
                <a href="tel:+918149814930" className="connect-link">
                  +91 8149814930
                </a>
              </p>
              <div className="connect-subblock">
                <p>{settings.call_hours || '10.00am - 6.00pm'}</p>
                <p>Monday - Saturday</p>
              </div>
            </div>
          </article>

          {/* 2. EMAIL */}
          <article
            className="connect-block"
            data-reveal
            style={{ '--reveal-delay': '40ms' } as CSSProperties}
          >
            <h2 className="connect-heading">EMAIL</h2>
            <div className="connect-body">
              <p>For general queries</p>
              <p>
                Please email{' '}
                <a
                  href="mailto:connect@lotusveda.in"
                  className="connect-link"
                >
                  connect@lotusveda.in
                </a>
              </p>
            </div>
          </article>

          {/* 3. INTERNATIONAL WHOLESALE ENQUIRIES */}
          <article
            className="connect-block"
            data-reveal
            style={{ '--reveal-delay': '60ms' } as CSSProperties}
          >
            <h2 className="connect-heading">
              INTERNATIONAL WHOLESALE ENQUIRIES :
            </h2>
            <div className="connect-body">
              <p>
                Please email at{' '}
                <a
                  href="mailto:wholesale@lotusveda.in"
                  className="connect-link"
                >
                  wholesale@lotusveda.in
                </a>
              </p>
            </div>
          </article>

          {/* 4. FOR COLLABORATIONS AND EVENTS */}
          <article
            className="connect-block"
            data-reveal
            style={{ '--reveal-delay': '80ms' } as CSSProperties}
          >
            <h2 className="connect-heading">FOR COLLABORATIONS AND EVENTS</h2>
            <div className="connect-body">
              <p>If you want to host an event with us or collaborate</p>
              <p>
                Please email at{' '}
                <a
                  href="mailto:collaborations@lotusveda.in"
                  className="connect-link"
                >
                  collaborations@lotusveda.in
                </a>
              </p>
            </div>
          </article>

          {/* 5. FOR IN-STORE SERVICES */}
          <article
            className="connect-block"
            data-reveal
            style={{ '--reveal-delay': '100ms' } as CSSProperties}
          >
            <h2 className="connect-heading">FOR IN-STORE SERVICES</h2>
            <div className="connect-body">
              <p>
                Please email at{' '}
                <a
                  href="mailto:services@lotusveda.in"
                  className="connect-link"
                >
                  services@lotusveda.in
                </a>
              </p>
            </div>
          </article>

          {/* 6. FOR PR & PRESS */}
          <article
            className="connect-block"
            data-reveal
            style={{ '--reveal-delay': '120ms' } as CSSProperties}
          >
            <h2 className="connect-heading">FOR PR &amp; PRESS</h2>
            <div className="connect-body">
              <p>For media enquiries, sourcing, imagery and sample requests.</p>
              <p>
                Please email at{' '}
                <a href="mailto:press@lotusveda.in" className="connect-link">
                  press@lotusveda.in
                </a>
              </p>
              <p className="connect-subblock">
                We usually reply to all emails within 3 working days, though it
                may take us a little longer during busy times.
              </p>
            </div>
          </article>

          {/* 7. STORE */}
          <article
            className="connect-block"
            data-reveal
            style={{ '--reveal-delay': '140ms' } as CSSProperties}
          >
            <h2 className="connect-heading">STORE:</h2>
            <div className="connect-body">
              <address className="connect-address">
                {settings.store_address}
              </address>

              <div className="connect-subblock">
                <p>{settings.store_hours}</p>
                <p>Open all days</p>
                <p>closed on diwali and holi</p>
              </div>

              <div className="connect-directions-wrap">
                <a
                  href={settings.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="click-here-link"
                  data-text="CLICK HERE FOR DIRECTIONS"
                >
                  CLICK HERE FOR DIRECTIONS
                </a>
              </div>
            </div>
          </article>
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
