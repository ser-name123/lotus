import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'

interface ServiceItem {
  number: string
  title: string
  bullets: string[]
  route?: string
}

const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'PERSONALISE / CUSTOMISE',
    bullets: [
      '- Hand embroidery: your name, a flower, a small motif or something beautiful',
      '- On Lotus Veda or any garment of your own, even a sneaker',
      '- Wednesday and Saturday, 3pm-6pm',
    ],
  },
  {
    number: '02',
    title: 'REFRESH / REPAIR',
    bullets: [
      '- Bring your Lotus Veda piece back to us, anytime',
      '- Mending, re-stitching, small fixes',
      '- A fresh finish, with a little added value',
      '- Choose your package: ask the store team',
    ],
  },
  {
    number: '03',
    title: 'BOOK YOUR APPOINTMENT',
    bullets: [
      '- With our dedicated Personal Shopper',
      '- Personal advice to help you complete your Lotus Veda look',
      '- One-to-one time in the store',
      '- Meet the founder, hear the story, have some chai together',
    ],
  },
  {
    number: '04',
    title: 'RESERVE IN STORE',
    bullets: [
      '- With no obligation to purchase, you can book and reserve one or more products in a Lotus Veda store',
      "- We'll hold the pieces for a day",
      '- Take your time to decide',
    ],
  },
  {
    number: '05',
    title: 'CO-CREATION',
    bullets: [
      '- Design a piece together with us',
      '- Choose fabric, colour and print',
      '- A limited, one-of-its-kind piece',
      '- Made slowly, by hand',
      '- Book an appointment',
    ],
  },
  {
    number: '06',
    title: 'GIFT CARDS',
    bullets: ['- Give the gift of choosing', '- Available on request'],
    route: '/shop',
  },
  {
    number: '07',
    title: 'GIFT PACK',
    bullets: [
      '- Handwoven pieces, thoughtfully wrapped to gift your loved ones',
      '- Choose a piece, we pack it with care',
      '- A handwritten note, if you like',
    ],
  },
  {
    number: '08',
    title: 'TOURIST SHIPPING',
    bullets: [
      '- We pack and ship your purchase to your doorstep, worldwide',
      '- No luggage worry',
    ],
  },
  {
    number: '09',
    title: 'PRIVATE SHOPPING',
    bullets: [
      '- Small groups, with the store just for you',
      '- Private viewings, closed-door and off-hours bookings, with arranged quiet fitting rooms',
      '- Guided through the collection by our personal shopper',
      '- Book a time and slot with our team',
    ],
  },
  {
    number: '10',
    title: 'PRIVATE PREVIEWS AND EARLY ACCESS',
    bullets: [
      '- Private previews for new collections',
      '- Early access to workshops, for our loyal customers',
      '- Ask the store team to be on the list',
    ],
  },
  {
    number: '11',
    title: 'CONCIERGE FOR LOCAL DELIVERIES',
    bullets: [
      '- Choose in store, we deliver to your hotel or home in Jaipur',
      '- Ask the store team to arrange',
    ],
  },
  {
    number: '12',
    title: 'HOST YOUR EVENT WITH US',
    bullets: [
      '- Our store space for artists and makers to host workshops, talks and small events',
      '- Intimate settings, a few guests at a time',
      '- Events are chosen by us, to suit the spirit of Lotus Veda',
      '- Discuss your idea with us',
    ],
  },
]

interface InStoreServicesPageProps {
  onNavigate: (path: string) => void
}

export function InStoreServicesPage({ onNavigate }: InStoreServicesPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null,
  )
  const [guestName, setGuestName] = useState('')
  const [guestContact, setGuestContact] = useState('')
  const [guestNote, setGuestNote] = useState('')
  const [enquirySubmitted, setEnquirySubmitted] = useState(false)
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!selectedService) {
      document.body.style.overflow = ''
      return
    }

    document.body.style.overflow = 'hidden'
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedService])

  const closeModal = () => {
    setSelectedService(null)
    setEnquirySubmitted(false)
    setGuestName('')
    setGuestContact('')
    setGuestNote('')
  }

  const handleServiceAction = (service: ServiceItem) => {
    if (service.route) {
      onNavigate(service.route)
      return
    }
    setEnquirySubmitted(false)
    setSelectedService(service)
  }

  const handleEnquirySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setEnquirySubmitted(true)
  }

  return (
    <main className="services-page" ref={pageRef}>
      {/* Section 1: IN STORE SERVICES Title Banner */}
      <section className="store-banner" aria-label="In-Store Services header">
        <div className="store-title-group" data-reveal>
          <h1 className="store-title">
            <span className="store-title-thin">IN STORE </span>
            <span className="store-title-light">SERVICES</span>
          </h1>
        </div>

        <div
          className="store-meta"
          aria-label="In-Store Services subtitle"
          data-reveal
          style={{ '--reveal-delay': '90ms' } as CSSProperties}
        >
          <span className="store-meta-light">LOTUS VEDA</span>
          <span className="store-meta-light">Jaipur Flagship | Experience</span>
        </div>
      </section>

      {/* Section 2: Editorial Intro Copy */}
      <section className="services-intro-section" data-reveal>
        <p className="services-intro-copy">
          Every Lotus Veda piece is the beginning of a story, and we love being
          part of what comes next. From hand embroidery and repairs to
          co-creation and private shopping, our services are designed to make
          your experience personal, unhurried and truly your own. Discover the
          many ways to make, keep, gift and enjoy handcrafted textiles with us.
        </p>
      </section>

      {/* Section 3: Wide Panoramic Jaipur Store Interior Photo */}
      <section className="services-hero-section" aria-label="Jaipur store interior">
        <figure className="services-hero-frame" data-reveal="curtain">
          <img
            src="/assets/in-store-banner.jpg"
            alt="Lotus Veda Jaipur flagship store interior with wooden craft table and handloom wall displays"
            className="services-hero-img"
            loading="eager"
          />
        </figure>
      </section>

      {/* Section 4: 01–12 Services Architectural 3x4 Hairline Grid */}
      <section className="services-grid-section" aria-label="All in-store services">
        <div className="services-grid">
          {SERVICES.map((service, index) => (
            <article
              key={service.number}
              className="services-card"
              data-reveal
              style={
                { '--reveal-delay': `${(index % 3) * 65}ms` } as CSSProperties
              }
            >
              <div className="services-card-body">
                <span className="services-card-num">{service.number}</span>
                <h2 className="services-card-title">{service.title}</h2>
                <div className="services-card-bullets">
                  {service.bullets.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>

              <div className="services-card-footer">
                <button
                  type="button"
                  className="services-more-btn"
                  data-text="CLICK HERE FOR MORE INFORMATION"
                  onClick={() => handleServiceAction(service)}
                >
                  CLICK HERE FOR MORE INFORMATION
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Minimalist Service Enquiry Modal */}
      {selectedService &&
        createPortal(
          <div
            className="journal-reader-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedService.number} ${selectedService.title}`}
            onClick={closeModal}
          >
            <article
              className="journal-reader-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="journal-reader-top">
                <span className="journal-reader-meta">
                  {selectedService.number} · LOTUS VEDA JAIPUR
                </span>
                <button
                  type="button"
                  className="gallery-lightbox-close"
                  onClick={closeModal}
                >
                  CLOSE ×
                </button>
              </div>

              <h2 className="journal-reader-title">{selectedService.title}</h2>

              <div className="services-modal-bullets">
                {selectedService.bullets.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>

              {enquirySubmitted ? (
                <div className="services-enquiry-done" role="status">
                  <p className="services-enquiry-done-title">
                    ENQUIRY RECEIVED
                  </p>
                  <p>
                    Thank you, {guestName}. Our Jaipur store team will reach out
                    shortly regarding {selectedService.title.toLowerCase()}.
                  </p>
                </div>
              ) : (
                <form
                  className="services-enquiry-form"
                  onSubmit={handleEnquirySubmit}
                >
                  <div className="giftcard-field">
                    <label htmlFor="svc-name" className="giftcard-field-label">
                      YOUR NAME
                    </label>
                    <input
                      id="svc-name"
                      type="text"
                      required
                      className="giftcard-underline-input"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                    />
                  </div>

                  <div className="giftcard-field">
                    <label
                      htmlFor="svc-contact"
                      className="giftcard-field-label"
                    >
                      PHONE OR EMAIL
                    </label>
                    <input
                      id="svc-contact"
                      type="text"
                      required
                      className="giftcard-underline-input"
                      value={guestContact}
                      onChange={(e) => setGuestContact(e.target.value)}
                    />
                  </div>

                  <div className="giftcard-field">
                    <label htmlFor="svc-note" className="giftcard-field-label">
                      NOTE / PREFERRED DATE (OPTIONAL)
                    </label>
                    <textarea
                      id="svc-note"
                      rows={2}
                      className="giftcard-underline-textarea"
                      value={guestNote}
                      onChange={(e) => setGuestNote(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="giftcard-add-btn">
                    REQUEST THIS SERVICE
                  </button>
                </form>
              )}

              <div className="services-modal-contact">
                <p>
                  Or reach the Jaipur store directly:{' '}
                  <a href="tel:+919809897687" className="store-contact-link">
                    +91 9809897687
                  </a>{' '}
                  ·{' '}
                  <a
                    href="mailto:lotusvedaaa@gmail.com"
                    className="store-contact-link"
                  >
                    lotusvedaaa@gmail.com
                  </a>
                </p>
              </div>
            </article>
          </div>,
          document.body,
        )}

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
