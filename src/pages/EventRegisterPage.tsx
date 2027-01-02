import {
  useEffect,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { getUpcomingEventBySlug, type UpcomingEventItem } from '../data/events'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { useCart } from '../context/CartContext'
import { saveCheckoutSession, splitFullName } from '../lib/checkoutSession'
import {
  CartAddedDrawer,
  type CartDrawerPreviewItem,
} from '../components/CartAddedDrawer'
import {
  createEventRegistration,
  fetchEventBookedSeats,
  fetchEvents,
} from '../lib/db'
import { sendNotificationEmail } from '../lib/email'

const TOTAL_SEATS_PER_SESSION = 10

function loadBookedCounts(slug: string): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(`lv_seats_v2_${slug}`)
    if (raw) return JSON.parse(raw) as Record<string, number>
  } catch {
    // fallback to 0 booked
  }
  return {}
}

function formatInr(amount: number) {
  return `₹ ${amount.toLocaleString('en-IN')} INR`
}

interface EventRegisterPageProps {
  slug: string
  onNavigate: (path: string) => void
}

export function EventRegisterPage({ slug, onNavigate }: EventRegisterPageProps) {
  const [event, setEvent] = useState<UpcomingEventItem>(() =>
    getUpcomingEventBySlug(slug),
  )
  const [maxSeatsPerSession, setMaxSeatsPerSession] = useState(
    TOTAL_SEATS_PER_SESSION,
  )
  const [sessionCapacities, setSessionCapacities] = useState<
    Record<string, number>
  >({})
  const pageRef = useScrollReveal<HTMLElement>()
  const { addItem } = useCart()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerItem, setDrawerItem] = useState<CartDrawerPreviewItem | null>(
    null,
  )

  const [selectedSession, setSelectedSession] = useState(event.sessions[0])
  const [confirmedSession, setConfirmedSession] = useState('')
  const [bookedBySession, setBookedBySession] = useState<Record<string, number>>(
    () => loadBookedCounts(slug),
  )
  const [seats, setSeats] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [attendeeName, setAttendeeName] = useState('')
  const [attendeeEmail, setAttendeeEmail] = useState('')
  const [attendeePhone, setAttendeePhone] = useState('')
  const [garmentNote, setGarmentNote] = useState('')
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [lastBookedSeats, setLastBookedSeats] = useState(1)
  const [paymentId, setPaymentId] = useState<string | null>(null)
  const [paymentError, setPaymentError] = useState('')
  const [isPaying] = useState(false)

  useEffect(() => {
    fetchEvents().then((rows) => {
      if (!rows) return
      const match = rows.find((r) => r.slug === slug)
      if (!match) return
      const fallback = getUpcomingEventBySlug(slug)
      const sessions =
        match.sessions.length > 0 ? match.sessions : fallback.sessions
      setEvent({
        id: match.id,
        slug: match.slug,
        image: match.image_url || fallback.image,
        imageAlt: match.image_alt || match.title,
        cardTitle: match.card_title,
        title: match.title,
        priceInr: match.price_inr,
        taxNote: match.tax_note || fallback.taxNote,
        bullets: match.bullets.length > 0 ? match.bullets : fallback.bullets,
        dateRange: match.date_range,
        timeRange: match.time_range,
        sessions,
        duration: match.duration || fallback.duration,
        venue: match.venue || fallback.venue,
        whatToBring: match.what_to_bring || fallback.whatToBring,
        cta: match.cta_label || fallback.cta,
        description:
          match.description.length > 0
            ? match.description
            : fallback.description,
      })
      setMaxSeatsPerSession(match.max_seats || TOTAL_SEATS_PER_SESSION)
      setSessionCapacities(match.session_capacities ?? {})
      setSelectedSession(sessions[0])
    })
  }, [slug])

  const getSessionCapacity = (session: string) =>
    Math.max(1, sessionCapacities[session] ?? maxSeatsPerSession)

  const availableSessions = event.sessions.filter(
    (s) => (bookedBySession[s] ?? 0) < getSessionCapacity(s),
  )

  const bookedCount = selectedSession
    ? (bookedBySession[selectedSession] ?? 0)
    : 0
  const selectedSessionCap = selectedSession
    ? getSessionCapacity(selectedSession)
    : maxSeatsPerSession
  const availableSeats = selectedSession
    ? Math.max(0, selectedSessionCap - bookedCount)
    : 0
  const maxSelectable = Math.min(6, availableSeats)
  const isSoldOut = availableSessions.length === 0 || availableSeats === 0
  const totalAmount = event.priceInr * seats

  useEffect(() => {
    fetchEventBookedSeats(slug).then((dbSeats) => {
      if (dbSeats) setBookedBySession(dbSeats)
    })
  }, [slug])

  useEffect(() => {
    if (availableSessions.length === 0) {
      if (selectedSession !== '') setSelectedSession('')
    } else if (!availableSessions.includes(selectedSession)) {
      setSelectedSession(availableSessions[0])
    }
  }, [availableSessions, selectedSession])

  useEffect(() => {
    if (availableSeats > 0 && seats > maxSelectable) {
      setSeats(maxSelectable)
    }
  }, [availableSeats, maxSelectable, seats])

  const handleBackClick = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    onNavigate('/events')
  }

  const finalizeBooking = (rzpPaymentId?: string) => {
    const nextBooked = {
      ...bookedBySession,
      [selectedSession]: bookedCount + seats,
    }
    setBookedBySession(nextBooked)
    try {
      window.localStorage.setItem(
        `lv_seats_v2_${slug}`,
        JSON.stringify(nextBooked),
      )
    } catch {
      // ignore storage errors
    }
    createEventRegistration({
      event_slug: slug,
      session_label: selectedSession,
      seats,
      guest_name: attendeeName,
      guest_email: attendeeEmail,
      guest_phone: attendeePhone,
      amount_inr: totalAmount,
      payment_reference: rzpPaymentId || '',
    }).catch(() => {})
    setLastBookedSeats(seats)
    setConfirmedSession(selectedSession)
    setPaymentId(rzpPaymentId ?? null)
    const code = `LV-${Math.floor(100000 + Math.random() * 900000)}`
    sendNotificationEmail({
      to: attendeeEmail.trim(),
      subject: `Event Registration Confirmed · ${code}`,
      customerName: attendeeName.trim(),
      heading: 'Event Registration Confirmed',
      orderRef: code,
      summaryLines: [
        `Event: ${event.title}`,
        `Session: ${selectedSession}`,
        `Seats: ${seats}`,
        `Amount: ${totalAmount > 0 ? `₹${totalAmount.toLocaleString('en-IN')}.00` : 'Complimentary'}`,
        ...(attendeePhone.trim() ? [`Phone / WhatsApp: ${attendeePhone.trim()}`] : []),
        ...(rzpPaymentId ? [`Payment ID: ${rzpPaymentId}`] : []),
      ],
    })
    setSubmittedRef(code)
    setSeats(1)
  }

  const handleConfirm = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSoldOut || seats > availableSeats || isPaying) return
    setPaymentError('')

    if (totalAmount > 0) {
      const code = `LV-${Math.floor(100000 + Math.random() * 900000)}`
      const { firstName, lastName } = splitFullName(attendeeName)
      saveCheckoutSession({
        type: 'event',
        orderRef: code,
        amountInr: totalAmount,
        description: `${event.title} (${seats} ${seats === 1 ? 'seat' : 'seats'})`,
        returnPath: '/events',
        items: [
          {
            title: event.title,
            subtitle: `${selectedSession} · ${seats} ${seats === 1 ? 'seat' : 'seats'}`,
            quantity: seats,
            amountInr: totalAmount,
            image: event.image,
          },
        ],
        prefill: {
          firstName,
          lastName,
          email: attendeeEmail,
          phone: attendeePhone,
        },
        payload: {
          event_slug: slug,
          session_label: selectedSession,
          seats,
        },
      })
      addItem(
        {
          id: `event-${slug}__${selectedSession}`,
          number: 'EV.',
          name: event.title,
          subtitle: selectedSession,
          priceLabel: `₹${event.priceInr.toLocaleString('en-IN')}`,
          unitPriceInr: event.priceInr,
          image: event.image,
        },
        seats,
      )
      setDrawerItem({
        title: event.title,
        priceText: `Rs.${totalAmount.toLocaleString('en-IN')}`,
        metaText: `${selectedSession} · ${seats} ${seats === 1 ? 'seat' : 'seats'}`,
        image: event.image,
      })
      setDrawerOpen(true)
      return
    }

    finalizeBooking()
  }

  return (
    <main className="register-page" ref={pageRef}>
      <div className="register-breadcrumb-bar" data-reveal>
        <a
          href="/events"
          className="register-back-link"
          data-text="BACK TO EVENT CALENDAR"
          onClick={handleBackClick}
        >
          BACK TO EVENT CALENDAR
        </a>
      </div>

      <section className="register-layout" aria-label={event.title}>
        {/* Left Column: Sticky Large Portrait Photo */}
        <div className="register-media-col">
          <div className="register-photo-frame" data-reveal="curtain">
            <img
              src={event.image}
              alt={event.imageAlt}
              className="register-photo-img"
            />
          </div>
        </div>

        {/* Right Column: Booking Controls & Workshop Details */}
        <div className="register-details-col" data-reveal>
          <header className="register-header">
            <h1 className="register-title register-title--compact">
              {event.title}
            </h1>

            <div className="register-price-block">
              <p className="register-price">{formatInr(totalAmount)}</p>
              <p className="register-tax-note">{event.taxNote}</p>
            </div>
          </header>

          {/* 3 Stacked Full-Width Sharp Controls (Stops automatically after 10 seats) */}
          <div className="register-controls">
            <div className="register-select-wrap">
              <label htmlFor="session-select" className="sr-only">
                Select workshop session
              </label>
              <select
                id="session-select"
                className="register-select"
                value={selectedSession}
                onChange={(e) => {
                  setSelectedSession(e.target.value)
                  setSubmittedRef(null)
                }}
                disabled={Boolean(submittedRef) || availableSessions.length === 0}
              >
                {availableSessions.length === 0 ? (
                  <option value="">All sessions booked</option>
                ) : (
                  availableSessions.map((session) => (
                    <option key={session} value={session}>
                      {session}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div
              className="register-stepper"
              role="group"
              aria-label="Number of seats"
            >
              <button
                type="button"
                className="register-stepper-btn"
                aria-label="Decrease seats"
                disabled={seats <= 1 || isSoldOut || Boolean(submittedRef)}
                onClick={() => setSeats((prev) => Math.max(1, prev - 1))}
              >
                −
              </button>
              <span className="register-stepper-value">
                {isSoldOut
                  ? 'SOLD OUT'
                  : `${seats} ${seats === 1 ? 'SEAT' : 'SEATS'}`}
              </span>
              <button
                type="button"
                className="register-stepper-btn"
                aria-label="Increase seats"
                disabled={
                  seats >= maxSelectable || isSoldOut || Boolean(submittedRef)
                }
                onClick={() =>
                  setSeats((prev) => Math.min(maxSelectable, prev + 1))
                }
              >
                +
              </button>
            </div>

            {!showForm && !submittedRef && (
              <button
                type="button"
                className="giftcard-add-btn"
                disabled={isSoldOut}
                onClick={() => setShowForm(true)}
              >
                {isSoldOut ? 'BOOKING CLOSED' : 'REGISTER NOW'}
              </button>
            )}
          </div>

          {/* Inline Minimal Attendee Details Form */}
          {showForm && !submittedRef && (
            <form className="register-form" onSubmit={handleConfirm}>
              <div className="register-field">
                <label htmlFor="attendee-name" className="register-field-label">
                  FULL NAME
                </label>
                <input
                  id="attendee-name"
                  type="text"
                  required
                  className="register-input"
                  placeholder="Your name"
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                />
              </div>

              <div className="register-field">
                <label htmlFor="attendee-email" className="register-field-label">
                  EMAIL
                </label>
                <input
                  id="attendee-email"
                  type="email"
                  required
                  className="register-input"
                  placeholder="you@example.com"
                  value={attendeeEmail}
                  onChange={(e) => setAttendeeEmail(e.target.value)}
                />
              </div>

              <div className="register-field">
                <label htmlFor="attendee-phone" className="register-field-label">
                  PHONE
                </label>
                <input
                  id="attendee-phone"
                  type="tel"
                  required
                  className="register-input"
                  placeholder="+91"
                  value={attendeePhone}
                  onChange={(e) => setAttendeePhone(e.target.value)}
                />
              </div>

              <div className="register-field">
                <label htmlFor="garment-note" className="register-field-label">
                  PIECE YOU&apos;RE BRINGING (OPTIONAL)
                </label>
                <input
                  id="garment-note"
                  type="text"
                  className="register-input"
                  placeholder="e.g., linen shirt, tote bag, sneakers"
                  value={garmentNote}
                  onChange={(e) => setGarmentNote(e.target.value)}
                />
              </div>

              {paymentError && (
                <p className="register-tax-note" role="alert">
                  {paymentError}
                </p>
              )}

              <div className="register-form-actions">
                <button
                  type="submit"
                  className="giftcard-add-btn"
                  disabled={isPaying}
                >
                  ADD TO CART
                </button>
                <button
                  type="button"
                  className="register-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  CANCEL
                </button>
              </div>
            </form>
          )}

          {/* Booking Confirmation State */}
          {submittedRef && (
            <div className="register-confirmation" role="status">
              <p className="register-confirmation-title">
                SEAT RESERVED · {submittedRef}
                {paymentId ? ` · ${paymentId}` : ''}
              </p>
              <p className="register-confirmation-text">
                Thank you, {attendeeName}. We have reserved {lastBookedSeats}{' '}
                {lastBookedSeats === 1 ? 'seat' : 'seats'} for{' '}
                <strong>{confirmedSession || selectedSession}</strong>. Confirmation details will be
                sent to {attendeeEmail}.
              </p>
              {availableSeats > 0 && (
                <button
                  type="button"
                  className="register-cancel-btn"
                  onClick={() => {
                    setSubmittedRef(null)
                    setShowForm(false)
                    setAttendeeName('')
                    setAttendeeEmail('')
                    setAttendeePhone('')
                    setGarmentNote('')
                  }}
                >
                  REGISTER ANOTHER SEAT
                </button>
              )}
            </div>
          )}

          {/* Structured Metadata (Session removed per client feedback) */}
          <dl className="register-meta-list">
            <div className="register-meta-row">
              <dt>Duration:</dt>
              <dd>{event.duration}</dd>
            </div>
            <div className="register-meta-row">
              <dt>Venue:</dt>
              <dd>{event.venue}</dd>
            </div>
            <div className="register-meta-row">
              <dt>What to bring:</dt>
              <dd>{event.whatToBring}</dd>
            </div>
          </dl>

          {/* Revised Editorial Description Paragraphs (exact Readymag copy) */}
          <div className="register-description">
            {event.description.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      <CartAddedDrawer
        open={drawerOpen}
        item={drawerItem}
        onClose={() => setDrawerOpen(false)}
        onCheckout={() => {
          setDrawerOpen(false)
          onNavigate('/checkout')
        }}
        onViewCart={() => {
          setDrawerOpen(false)
          onNavigate('/cart')
        }}
      />
    </main>
  )
}
