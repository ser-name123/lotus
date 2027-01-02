import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'
import {
  createAppointment,
  fetchBookedAppointmentSlots,
  fetchInStoreServices,
} from '../lib/db'
import { sendNotificationEmail } from '../lib/email'

const ALL_TIME_SLOTS = [
  '11:00 AM - 1:00 PM',
  '1:00 PM - 3:00 PM',
  '3:00 PM - 5:00 PM',
  '5:00 PM - 7:00 PM',
]

const BOOKED_SLOTS_KEY = 'lv_booked_appointment_counts_v2'

function getLocalBookedCounts(
  serviceNumber: string,
  date: string,
): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(BOOKED_SLOTS_KEY)
    if (!raw) return {}
    const map = JSON.parse(raw) as Record<string, Record<string, number>>
    return map[`${serviceNumber}__${date}`] ?? {}
  } catch {
    return {}
  }
}

function incrementLocalBookedCount(
  serviceNumber: string,
  date: string,
  slot: string,
) {
  try {
    const raw = window.localStorage.getItem(BOOKED_SLOTS_KEY)
    const map = raw
      ? (JSON.parse(raw) as Record<string, Record<string, number>>)
      : {}
    const key = `${serviceNumber}__${date}`
    const prev = map[key] ?? {}
    map[key] = { ...prev, [slot]: (prev[slot] ?? 0) + 1 }
    window.localStorage.setItem(BOOKED_SLOTS_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
}

type ServiceActionType = 'appointment' | 'route' | 'mailto' | 'note'

interface ServiceItem {
  number: string
  title: string
  bullets: string[]
  ctaLabel: string
  actionType: ServiceActionType
  route?: string
  mailto?: string
  timeSlots?: string[]
  maxGuestsPerSlot?: number
  slotCapacities?: Record<string, number>
  blockedDates?: string[]
}

const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'PERSONALISE / CUSTOMISE',
    bullets: [
      '• Hand embroider your name, a flower, a small motif or something beautiful from our design book.',
      '• On Lotus Veda or any garment of your own, even a sneaker',
      '• In store : Wednesday and Saturday, 3pm-5pm',
    ],
    ctaLabel: 'CLICK HERE TO BOOK AN APPOINTMENT',
    actionType: 'appointment',
  },
  {
    number: '02',
    title: 'REFRESH / REPAIR',
    bullets: [
      '• Bring your Lotus Veda piece back to us, anytime',
      '• Mending, re-stitching, small fixes',
      '• A fresh finish, with a little added value',
      '• Choose your package.',
    ],
    ctaLabel: 'CLICK HERE TO CHOOSE YOUR PACKAGE',
    actionType: 'route',
    route: '/service-packages',
  },
  {
    number: '03',
    title: 'PERSONAL SHOPPER',
    bullets: [
      '• Shop with our dedicated Personal Shopper',
      '• Personal advice to help you complete your Lotus Veda look',
      '• One-to-one time in the store',
    ],
    ctaLabel: 'CLICK HERE TO BOOK AN APPOINTMENT',
    actionType: 'appointment',
  },
  {
    number: '04',
    title: 'RESERVE IN STORE',
    bullets: [
      '• With no obligation to purchase, you can book and reserve one or more products in a Lotus Veda store',
      "• We'll hold the pieces for a day",
      '• Take your time to decide',
    ],
    ctaLabel: 'ASK THE STORE TEAM FOR MORE INFORMATION',
    actionType: 'note',
  },
  {
    number: '05',
    title: 'CO-CREATION',
    bullets: [
      '• Design a piece together with us',
      '• Choose fabric, colour and print',
      '• Your design will be crafted in our Lotus Veda silhouette',
      '• A limited, one-of-its-kind piece',
      '• Made slowly, by hand',
    ],
    ctaLabel: 'CLICK HERE TO BOOK AN APPOINTMENT',
    actionType: 'appointment',
  },
  {
    number: '06',
    title: 'GIFT CARDS',
    bullets: [
      '• Give the gift of choosing',
      '• Available in store on request or buy on this website',
    ],
    ctaLabel: 'SHOP HERE',
    actionType: 'route',
    route: '/shop',
  },
  {
    number: '07',
    title: 'GIFT PACK',
    bullets: [
      '• Handwoven pieces, thoughtfully wrapped to gift your loved ones',
      '• Choose a piece, we pack it with care',
      '• Shipped on request',
      '• A handwritten note, if you like',
    ],
    ctaLabel: 'ASK THE STORE TEAM FOR MORE INFORMATION',
    actionType: 'note',
  },
  {
    number: '08',
    title: 'TOURIST SHIPPING',
    bullets: [
      '• We pack and ship your purchase to your doorstep, worldwide',
      '• No luggage worry',
    ],
    ctaLabel: 'ASK THE STORE TEAM FOR MORE INFORMATION',
    actionType: 'note',
  },
  {
    number: '09',
    title: 'PRIVATE SHOPPING',
    bullets: [
      '• Small groups, with the store just for you',
      '• Private viewings, closed-door and off-hours bookings, with arranged quiet fitting rooms',
      '• Guided through the collection by our personal shopper',
      '• Book a time and slot with our team',
    ],
    ctaLabel: 'CLICK HERE TO BOOK AN APPOINTMENT',
    actionType: 'appointment',
  },
  {
    number: '10',
    title: 'PRIVATE PREVIEWS AND EARLY ACCESS',
    bullets: [
      '• Private previews for new collections',
      '• Early access to workshops, for our loyal customers',
      '• Ask the store team to be on the list',
    ],
    ctaLabel: 'SEND A REQUEST',
    actionType: 'appointment',
  },
  {
    number: '11',
    title: 'CONCIERGE FOR LOCAL DELIVERIES',
    bullets: [
      '• Choose in store, we deliver to your hotel or home in Jaipur',
    ],
    ctaLabel: 'ASK THE STORE TEAM TO ARRANGE',
    actionType: 'note',
  },
  {
    number: '12',
    title: 'HOST YOUR EVENT WITH US',
    bullets: [
      '• Our store is a space for artists and makers to host workshops, talks and small events',
      '• Music, yoga, book readings, meditation and more are all welcome',
      '• Gatherings are intimate, with just a few guests at a time',
      '• We curate events that feel true to Lotus Veda',
      '• Have an idea? Discuss it with us and host your event',
    ],
    ctaLabel: 'MAIL YOUR IDEA',
    actionType: 'mailto',
    mailto: 'mailto:collaborations@lotusveda.in?subject=Host%20Your%20Event%20With%20Lotus%20Veda',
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
  const [services, setServices] = useState<ServiceItem[]>(SERVICES)
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null,
  )
  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [preferredDate, setPreferredDate] = useState(getTodayIso)
  const [preferredSlot, setPreferredSlot] = useState(ALL_TIME_SLOTS[0])
  const [bookedCounts, setBookedCounts] = useState<Record<string, number>>({})
  const [confirmedSlot, setConfirmedSlot] = useState('')
  const [guestNote, setGuestNote] = useState('')
  const [enquirySubmitted, setEnquirySubmitted] = useState(false)
  const [showTopBtn, setShowTopBtn] = useState(false)

  const serviceSlots =
    selectedService?.timeSlots && selectedService.timeSlots.length > 0
      ? selectedService.timeSlots
      : ALL_TIME_SLOTS
  const getSlotCapacity = (slot: string) =>
    Math.max(
      1,
      selectedService?.slotCapacities?.[slot] ??
        selectedService?.maxGuestsPerSlot ??
        1,
    )
  const isDateBlocked = Boolean(
    selectedService?.blockedDates?.includes(preferredDate),
  )

  const availableSlots = isDateBlocked
    ? []
    : serviceSlots.filter(
        (slot) => (bookedCounts[slot] ?? 0) < getSlotCapacity(slot),
      )

  useEffect(() => {
    if (!selectedService) {
      setBookedCounts({})
      return
    }
    let cancelled = false
    const localCounts = getLocalBookedCounts(
      selectedService.number,
      preferredDate,
    )
    setBookedCounts(localCounts)

    fetchBookedAppointmentSlots(selectedService.number, preferredDate).then(
      (dbCounts) => {
        if (cancelled) return
        if (dbCounts) {
          setBookedCounts(dbCounts)
        }
      },
    )
    return () => {
      cancelled = true
    }
  }, [selectedService, preferredDate])

  useEffect(() => {
    if (availableSlots.length === 0) {
      setPreferredSlot('')
    } else if (!availableSlots.includes(preferredSlot)) {
      setPreferredSlot(availableSlots[0])
    }
  }, [bookedCounts, preferredSlot, selectedService, preferredDate])

  useEffect(() => {
    fetchInStoreServices().then((rows) => {
      if (!rows) return
      setServices(
        rows.map((r) => ({
          number: r.display_number,
          title: r.title,
          bullets: r.bullets,
          ctaLabel: r.cta_label,
          actionType: r.action_type,
          route: r.action_type === 'route' ? r.action_target : undefined,
          mailto: r.action_type === 'mailto' ? r.action_target : undefined,
          timeSlots:
            r.time_slots && r.time_slots.length > 0
              ? r.time_slots
              : ALL_TIME_SLOTS,
          maxGuestsPerSlot: r.max_guests_per_slot ?? 1,
          slotCapacities: r.slot_capacities ?? {},
          blockedDates: r.blocked_dates ?? [],
        })),
      )
    })
  }, [])

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isModalOpen = Boolean(selectedService)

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
    setEnquirySubmitted(false)
    setGuestName('')
    setGuestPhone('')
    setGuestEmail('')
    setPreferredDate(getTodayIso())
    setPreferredSlot(ALL_TIME_SLOTS[0])
    setGuestNote('')
  }

  const handleServiceAction = (service: ServiceItem) => {
    if (service.actionType === 'route' && service.route) {
      onNavigate(service.route)
      return
    }
    if (service.actionType === 'appointment') {
      setEnquirySubmitted(false)
      setSelectedService(service)
    }
  }

  const handleEnquirySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedService || !preferredSlot) return
    const bookedSlotNow = preferredSlot
    setConfirmedSlot(bookedSlotNow)
    incrementLocalBookedCount(
      selectedService.number,
      preferredDate,
      bookedSlotNow,
    )
    setBookedCounts((prev) => ({
      ...prev,
      [bookedSlotNow]: (prev[bookedSlotNow] ?? 0) + 1,
    }))
    createAppointment({
      service_number: selectedService.number,
      service_title: selectedService.title,
      guest_name: guestName,
      guest_contact: `${guestPhone.trim()} · ${guestEmail.trim()}`,
      preferred_date: preferredDate,
      preferred_slot: bookedSlotNow,
      note: guestNote,
    }).catch(() => {})
    sendNotificationEmail({
      to: guestEmail.trim(),
      subject: `Appointment Request · ${selectedService.title}`,
      customerName: guestName.trim(),
      heading: 'In-Store Appointment Request Received',
      summaryLines: [
        `Service: ${selectedService.number} ${selectedService.title}`,
        `Date: ${preferredDate}`,
        `Time Slot: ${bookedSlotNow}`,
        `Mobile: ${guestPhone.trim()}`,
        ...(guestNote.trim() ? [`Note: ${guestNote.trim()}`] : []),
        'Our Jaipur store team will confirm your appointment shortly.',
      ],
    })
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
          {services.map((service, index) => (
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
                    {preferredDate} ({confirmedSlot || preferredSlot}) shortly.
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

                  <div className="services-modal-row">
                    <div className="giftcard-field">
                      <label
                        htmlFor="svc-phone"
                        className="giftcard-field-label"
                      >
                        MOBILE NUMBER *
                      </label>
                      <input
                        id="svc-phone"
                        type="tel"
                        required
                        placeholder="+91"
                        className="giftcard-underline-input"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                      />
                    </div>

                    <div className="giftcard-field">
                      <label
                        htmlFor="svc-email"
                        className="giftcard-field-label"
                      >
                        EMAIL ADDRESS *
                      </label>
                      <input
                        id="svc-email"
                        type="email"
                        required
                        className="giftcard-underline-input"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                      />
                    </div>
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
                        disabled={availableSlots.length === 0}
                        onChange={(e) => setPreferredSlot(e.target.value)}
                      >
                        {availableSlots.length === 0 ? (
                          <option value="">
                            {isDateBlocked
                              ? 'Date unavailable — pick another date'
                              : 'All slots booked — pick another date'}
                          </option>
                        ) : (
                          availableSlots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))
                        )}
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

                  <button
                    type="submit"
                    className="giftcard-add-btn"
                    disabled={availableSlots.length === 0}
                  >
                    {availableSlots.length === 0
                      ? 'NO SLOTS AVAILABLE ON THIS DATE'
                      : 'CONFIRM APPOINTMENT REQUEST'}
                  </button>
                </form>
              )}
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
