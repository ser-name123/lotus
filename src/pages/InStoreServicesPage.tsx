import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'

type ServiceActionType =
  | 'appointment'
  | 'garment-care'
  | 'route'
  | 'mailto'
  | 'note'

interface ServiceItem {
  number: string
  title: string
  bullets: string[]
  ctaLabel: string
  actionType: ServiceActionType
  route?: string
  mailto?: string
}

const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'PERSONALISE / CUSTOMISE',
    bullets: [
      '- Hand embroidery: your name, a flower, a small motif or something beautiful',
      '- On Lotus Veda or any garment of your own, even a sneaker',
      '- In store : Wednesday and Saturday, 3pm-5pm',
    ],
    ctaLabel: 'CLICK HERE TO BOOK AN APPOINTMENT',
    actionType: 'appointment',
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
    ctaLabel: 'CLICK HERE FOR MORE INFORMATION',
    actionType: 'garment-care',
  },
  {
    number: '03',
    title: 'PERSONAL SHOPPER',
    bullets: [
      '- With our dedicated Personal Shopper',
      '- Personal advice to help you complete your Lotus Veda look',
      '- One-to-one time in the store',
      '- Meet the founder, hear the story, have some chai together',
    ],
    ctaLabel: 'CLICK HERE TO BOOK AN APPOINTMENT',
    actionType: 'appointment',
  },
  {
    number: '04',
    title: 'RESERVE IN STORE',
    bullets: [
      '- With no obligation to purchase, you can book and reserve one or more products in a Lotus Veda store',
      "- We'll hold the pieces for a day",
      '- Take your time to decide',
    ],
    ctaLabel: 'ASK THE STORE TEAM FOR MORE INFORMATION',
    actionType: 'note',
  },
  {
    number: '05',
    title: 'CO-CREATION',
    bullets: [
      '- Design a piece together with us',
      '- Choose fabric, colour and print',
      '- Your design will be crafted in our Lotus Veda silhouette',
      '- A limited, one-of-its-kind piece',
      '- Made slowly, by hand',
    ],
    ctaLabel: 'CLICK HERE TO BOOK AN APPOINTMENT',
    actionType: 'appointment',
  },
  {
    number: '06',
    title: 'GIFT CARDS',
    bullets: ['- Give the gift of choosing', '- Available on request'],
    ctaLabel: 'SHOP HERE',
    actionType: 'route',
    route: '/shop',
  },
  {
    number: '07',
    title: 'GIFT PACK',
    bullets: [
      '- Handwoven pieces, thoughtfully wrapped to gift your loved ones',
      '- Choose a piece, we pack it with care',
      '- A handwritten note, if you like',
      '- Shipped on request',
    ],
    ctaLabel: 'ASK THE STORE TEAM FOR MORE INFORMATION',
    actionType: 'note',
  },
  {
    number: '08',
    title: 'TOURIST SHIPPING',
    bullets: [
      '- We pack and ship your purchase to your doorstep, worldwide',
      '- No luggage worry',
    ],
    ctaLabel: 'ASK THE STORE TEAM FOR MORE INFORMATION',
    actionType: 'note',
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
    ctaLabel: 'CLICK HERE TO BOOK AN APPOINTMENT',
    actionType: 'appointment',
  },
  {
    number: '10',
    title: 'PRIVATE PREVIEWS AND EARLY ACCESS',
    bullets: [
      '- Private previews for new collections',
      '- Early access to workshops, for our loyal customers',
      '- Ask the store team to be on the list',
    ],
    ctaLabel: 'SEND A REQUEST',
    actionType: 'appointment',
  },
  {
    number: '11',
    title: 'CONCIERGE FOR LOCAL DELIVERIES',
    bullets: [
      '- Choose in store, we deliver to your hotel or home in Jaipur',
      '- Ask the store team to arrange',
    ],
    ctaLabel: 'ASK THE STORE TEAM TO ARRANGE',
    actionType: 'note',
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
    ctaLabel: 'MAIL YOUR IDEA',
    actionType: 'mailto',
    mailto: 'mailto:lotus.veda@yahoo.com?subject=Host%20Your%20Event%20With%20Lotus%20Veda',
  },
]

const GARMENT_CARE_TIERS = [
  {
    number: '01.',
    name: 'REFRESH',
    subtitle: 'Professional Wash & Press',
    price: '₹450',
    description:
      'Give your garment a little refresh. We offer professional washing and steam pressing to bring it back looking and feeling its best.',
    bullets: [
      'Drop off your garment at our store.',
      'Turnaround time: 1 week.',
    ],
    closingLines: [],
  },
  {
    number: '02.',
    name: 'REPAIR',
    subtitle: 'Mending & Fixes',
    price: 'Price on assessment',
    description:
      "A little wear and tear shouldn't mean the end of a good garment. From loose buttons and damaged buttonholes to tears and other everyday fixes, we'll help you mend and make it last.",
    bullets: [
      'Share an image of the damage with us.',
      'Drop off your garment at our store or arrange a pick-up.',
      'We use visible mending wherever possible, making the repair a thoughtful design detail.',
    ],
    closingLines: ['Pricing will depend on the nature of the repair.'],
  },
  {
    number: '03.',
    name: 'RESTORE / REFURBISH',
    subtitle: 'A New Lease of Life',
    price: '₹3,000 onwards',
    description:
      'Sometimes, a garment deserves more than a repair. We reimagine and restore your existing piece through thoughtful interventions such as embroidery, block printing, button changes and other design details.',
    bullets: [],
    closingLines: [
      'Each restoration is designed by our team, with the final design decided by us based on the garment.',
      'Give an old favourite a new identity, and keep its story going.',
    ],
  },
]

function getTodayIso() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

interface InStoreServicesPageProps {
  onNavigate: (path: string) => void
}

export function InStoreServicesPage({ onNavigate }: InStoreServicesPageProps) {
  const pageRef = useScrollReveal<HTMLElement>()
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null,
  )
  const [showGarmentCare, setShowGarmentCare] = useState(false)
  const [guestName, setGuestName] = useState('')
  const [guestContact, setGuestContact] = useState('')
  const [preferredDate, setPreferredDate] = useState(getTodayIso)
  const [preferredSlot, setPreferredSlot] = useState('3:00 PM - 5:00 PM')
  const [guestNote, setGuestNote] = useState('')
  const [enquirySubmitted, setEnquirySubmitted] = useState(false)
  const [showTopBtn, setShowTopBtn] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isModalOpen = Boolean(selectedService || showGarmentCare)

  useEffect(() => {
    if (!isModalOpen) {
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
  }, [isModalOpen])

  const closeModal = () => {
    setSelectedService(null)
    setShowGarmentCare(false)
    setEnquirySubmitted(false)
    setGuestName('')
    setGuestContact('')
    setPreferredDate(getTodayIso())
    setPreferredSlot('3:00 PM - 5:00 PM')
    setGuestNote('')
  }

  const handleServiceAction = (service: ServiceItem) => {
    if (service.actionType === 'route' && service.route) {
      onNavigate(service.route)
      return
    }
    if (service.actionType === 'garment-care') {
      setShowGarmentCare(true)
      return
    }
    if (service.actionType === 'appointment') {
      setEnquirySubmitted(false)
      setSelectedService(service)
    }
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
          <span className="store-meta-light">Care.</span>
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
      <section
        className="services-hero-section"
        aria-label="Jaipur store interior"
      >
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
      <section
        className="services-grid-section"
        aria-label="All in-store services"
      >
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
                {service.actionType === 'note' ? (
                  <p className="services-card-note">{service.ctaLabel}</p>
                ) : service.actionType === 'mailto' && service.mailto ? (
                  <a
                    href={service.mailto}
                    className="click-here-link"
                    data-text={service.ctaLabel}
                  >
                    {service.ctaLabel}
                  </a>
                ) : (
                  <button
                    type="button"
                    className="click-here-link"
                    data-text={service.ctaLabel}
                    onClick={() => handleServiceAction(service)}
                  >
                    {service.ctaLabel}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* GARMENT CARE Popup Box (02 REFRESH / REPAIR) */}
      {showGarmentCare &&
        createPortal(
          <div
            className="journal-reader-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Garment Care"
            onClick={closeModal}
          >
            <article
              className="journal-reader-modal garment-care-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="journal-reader-top">
                <span className="journal-reader-meta">
                  02 · REFRESH / REPAIR · LOTUS VEDA JAIPUR
                </span>
                <button
                  type="button"
                  className="gallery-lightbox-close"
                  onClick={closeModal}
                >
                  CLOSE ×
                </button>
              </div>

              <h2 className="journal-reader-title">GARMENT CARE</h2>
              <p className="garment-care-lead">
                Good clothes deserve a longer life. Whether your garment needs a
                refresh, a little repair or a new lease of life, we&apos;re here
                to help you keep it going.
              </p>

              <div className="garment-care-list">
                {GARMENT_CARE_TIERS.map((tier) => (
                  <div key={tier.number} className="garment-care-tier">
                    <div className="garment-care-tier-head">
                      <div>
                        <span className="garment-care-tier-num">
                          {tier.number} {tier.name}
                        </span>
                        <p className="garment-care-tier-sub">
                          {tier.subtitle} | {tier.price}
                        </p>
                      </div>
                    </div>
                    <p className="garment-care-tier-desc">{tier.description}</p>
                    {tier.bullets.length > 0 && (
                      <ul className="garment-care-bullets">
                        {tier.bullets.map((bullet) => (
                          <li key={bullet}>* {bullet}</li>
                        ))}
                      </ul>
                    )}
                    {tier.closingLines.map((line) => (
                      <p key={line} className="garment-care-tier-desc">
                        {line}
                      </p>
                    ))}
                  </div>
                ))}
              </div>

              <div className="services-modal-contact">
                <p>
                  Bring your piece to Lotus Veda, Jaipur or call{' '}
                  <a href="tel:+919897670989" className="store-contact-link">
                    +91 9897670989
                  </a>{' '}
                  ·{' '}
                  <a
                    href="mailto:lotus.veda@yahoo.com"
                    className="store-contact-link"
                  >
                    lotus.veda@yahoo.com
                  </a>
                </p>
              </div>
            </article>
          </div>,
          document.body,
        )}

      {/* Minimalist Appointment / Request Popup Box */}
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
                  {selectedService.number} · BOOK AN APPOINTMENT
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
                    APPOINTMENT REQUEST RECEIVED
                  </p>
                  <p>
                    Thank you, {guestName}. Our Jaipur store team will confirm
                    your slot for {selectedService.title.toLowerCase()} on{' '}
                    {preferredDate} ({preferredSlot}) shortly.
                  </p>
                </div>
              ) : (
                <form
                  className="services-enquiry-form"
                  onSubmit={handleEnquirySubmit}
                >
                  <div className="giftcard-field">
                    <label htmlFor="svc-name" className="giftcard-field-label">
                      YOUR NAME *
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
                      PHONE OR EMAIL *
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

                  <div className="services-modal-row">
                    <div className="giftcard-field">
                      <label
                        htmlFor="svc-date"
                        className="giftcard-field-label"
                      >
                        PREFERRED DATE *
                      </label>
                      <input
                        id="svc-date"
                        type="date"
                        required
                        min={getTodayIso()}
                        className="giftcard-underline-input"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                      />
                    </div>

                    <div className="giftcard-field">
                      <label
                        htmlFor="svc-slot"
                        className="giftcard-field-label"
                      >
                        PREFERRED TIME *
                      </label>
                      <select
                        id="svc-slot"
                        className="giftcard-underline-input"
                        value={preferredSlot}
                        onChange={(e) => setPreferredSlot(e.target.value)}
                      >
                        <option value="11:00 AM - 1:00 PM">
                          11:00 AM - 1:00 PM
                        </option>
                        <option value="1:00 PM - 3:00 PM">
                          1:00 PM - 3:00 PM
                        </option>
                        <option value="3:00 PM - 5:00 PM">
                          3:00 PM - 5:00 PM
                        </option>
                        <option value="5:00 PM - 7:00 PM">
                          5:00 PM - 7:00 PM
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="giftcard-field">
                    <label htmlFor="svc-note" className="giftcard-field-label">
                      NOTE (OPTIONAL)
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
                    CONFIRM APPOINTMENT REQUEST
                  </button>
                </form>
              )}

              <div className="services-modal-contact">
                <p>
                  Or reach the Jaipur store directly:{' '}
                  <a href="tel:+919897670989" className="store-contact-link">
                    +91 9897670989
                  </a>{' '}
                  ·{' '}
                  <a
                    href="mailto:lotus.veda@yahoo.com"
                    className="store-contact-link"
                  >
                    lotus.veda@yahoo.com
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
