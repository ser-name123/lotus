import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { fetchSiteSettings, type DbSiteSettings } from '../lib/db'

const DEFAULT_SETTINGS: DbSiteSettings = {
  id: 'default',
  store_address:
    '3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur, Rajasthan 302005 , INDIA',
  phone: '+91 9897670989',
  email: 'lotus.veda@yahoo.com',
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
      {/* Section 1: CONNECT Title Banner */}
      <section className="store-banner" aria-label="Connect header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-light">CONNECT</span>
          </h1>
        </div>
      </section>

      {/* Section 2: 3-Block Left-Offset Editorial Directory */}
      <section className="connect-directory" aria-label="Contact directory">
        <div className="connect-column">
          {/* 1. CALL */}
          <div className="connect-block" data-reveal>
            <h2 className="connect-heading">CALL:</h2>
            <div className="connect-body">
              <p className="connect-lead">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="connect-link"
                >
                  {settings.phone}
                </a>
              </p>
              <div className="connect-subblock">
                <p>{settings.call_hours}</p>
                <p>Monday - Saturday</p>
                <p>Closed on holi and diwali</p>
              </div>
            </div>
          </div>

          {/* 2. EMAIL */}
          <div
            className="connect-block"
            data-reveal
            style={{ '--reveal-delay': '40ms' } as CSSProperties}
          >
            <h2 className="connect-heading">EMAIL:</h2>
            <div className="connect-body">
              <p className="connect-lead">
                <a href={`mailto:${settings.email}`} className="connect-link">
                  {settings.email}
                </a>
              </p>
              <div className="connect-subblock">
                <p>For International Wholesale Enquiries</p>
                <p>For Collaborations and any other queries.</p>
              </div>
              <p className="connect-subblock">
                We usually reply to all emails within 3 working days, though it
                may take us a little longer during busy times.
              </p>
            </div>
          </div>

          {/* 3. STORE */}
          <div
            className="connect-block"
            data-reveal
            style={{ '--reveal-delay': '80ms' } as CSSProperties}
          >
            <h2 className="connect-heading">STORE:</h2>
            <div className="connect-body">
              <address className="connect-address">
                <p>{settings.store_address}</p>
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
