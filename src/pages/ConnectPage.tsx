import { useEffect, useState, type CSSProperties } from 'react'
import { useScrollReveal } from '../hooks/useScrollReveal'

const ENQUIRY_SECTIONS = [
  'INTERNATIONAL WHOLESALE ENQUIRIES :',
  'FOR COLLABORATIONS:',
  'CAREER:',
  'POST:',
  'PRESS ENQUIRIES:',
  'LEGAL ENQUIRIES:',
]

export function ConnectPage() {
  const pageRef = useScrollReveal<HTMLElement>()
  const [showTopBtn, setShowTopBtn] = useState(false)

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

      {/* Section 2: 9-Block Left-Offset Editorial Directory */}
      <section className="connect-directory" aria-label="Contact directory">
        <div className="connect-column">
          {/* 1. CALL */}
          <div className="connect-block" data-reveal>
            <h2 className="connect-heading">CALL:</h2>
            <div className="connect-body">
              <p className="connect-lead">
                <a href="tel:+919897670989" className="connect-link">
                  +91 9897670989
                </a>
              </p>
              <div className="connect-subblock">
                <p>call us at</p>
                <p>10.00am - 6.00pm (India time)</p>
                <p>monday - saturday</p>
                <p>closed on holi and diwali</p>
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
                You can send an email{' '}
                <a
                  href="mailto:lotusvedaaa@gmail.com"
                  className="connect-link"
                >
                  lotusvedaaa@gmail.com
                </a>
              </p>
              <p className="connect-subblock">
                Please include as much information as you can, including your
                order number if relevant, so that we can try and resolve your
                query immediately. We aim to respond to all emails within 3
                working days - but at busy times this may take a little longer.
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
                <p>
                  3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur,
                  Rajasthan 302005
                </p>
                <p>India</p>
                <p>
                  <a href="tel:+919990909090" className="connect-link">
                    +91 9990909090
                  </a>
                </p>
                <p>
                  email:{' '}
                  <a
                    href="mailto:lotusvedaaa@gmail.com"
                    className="connect-link"
                  >
                    lotusvedaaa@gmail.com
                  </a>
                </p>
              </address>

              <div className="connect-directions-wrap">
                <a
                  href="https://maps.app.goo.gl/M14gaZujfKJy4mev7?g_st=ic"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="store-underlined-link"
                >
                  <span>CLICK HERE FOR DIRECTIONS</span>
                  <span className="store-link-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* 4–9. Enquiry Categories */}
          {ENQUIRY_SECTIONS.map((heading, index) => (
            <div
              key={heading}
              className="connect-block"
              data-reveal
              style={{ '--reveal-delay': `${(index % 3) * 40}ms` } as CSSProperties}
            >
              <h2 className="connect-heading">{heading}</h2>
              <div className="connect-body">
                <p>
                  Please email at{' '}
                  <a
                    href="mailto:lotusvedaaa@gmail.com"
                    className="connect-link"
                  >
                    lotusvedaaa@gmail.com
                  </a>
                </p>
                <p>for enquiries</p>
              </div>
            </div>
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
