import {
  useEffect,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { getUpcomingEventBySlug } from '../data/events'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { useCurrency } from '../context/CurrencyContext'
import { CurrencySwitcher } from '../components/CurrencySwitcher'

const TOTAL_SEATS_PER_SESSION = 10
const INITIAL_BOOKED: Record<string, number> = {
  'Wednesday · 3:00 PM – 6:00 PM': 3,
  'Saturday · 3:00 PM – 6:00 PM': 5,
}

function loadBookedCounts(slug: string): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(`lv_seats_${slug}`)
    if (raw) return JSON.parse(raw) as Record<string, number>
  } catch {
    // fallback to defaults
  }
  return { ...INITIAL_BOOKED }
}

interface EventRegisterPageProps {
  slug: string
  onNavigate: (path: string) => void
}

export function EventRegisterPage({ slug, onNavigate }: EventRegisterPageProps) {
  const event = getUpcomingEventBySlug(slug)
  const pageRef = useScrollReveal<HTMLElement>()
  const { formatPrice } = useCurrency()

  const [selectedSession, setSelectedSession] = useState(event.sessions[0])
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

  const bookedCount = bookedBySession[selectedSession] ?? 0
  const availableSeats = Math.max(0, TOTAL_SEATS_PER_SESSION - bookedCount)
  const maxSelectable = Math.min(6, availableSeats)
  const isSoldOut = availableSeats === 0
  const totalAmount = event.priceInr * seats

  useEffect(() => {
    if (availableSeats > 0 && seats > maxSelectable) {
      setSeats(maxSelectable)
    }
  }, [availableSeats, maxSelectable, seats])

  const handleBackClick = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    onNavigate('/events')
  }

  const handleConfirm = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSoldOut || seats > availableSeats) return
    const nextBooked = {
      ...bookedBySession,
      [selectedSession]: bookedCount + seats,
    }
    setBookedBySession(nextBooked)
    try {
      window.localStorage.setItem(`lv_seats_${slug}`, JSON.stringify(nextBooked))
    } catch {
      // ignore storage errors
    }
    setLastBookedSeats(seats)
    const code = `LV-${Math.floor(100000 + Math.random() * 900000)}`
    setSubmittedRef(code)
    setSeats(1)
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
            <h1 className="register-title">{event.title}</h1>

            <div className="register-price-block">
              <div className="amount-currency-row">
                <p className="register-price">{formatPrice(totalAmount)}</p>
                <CurrencySwitcher />
              </div>
              <p className="register-tax-note">{event.taxNote}</p>
            </div>
          </header>

          {/* Live Seat Availability Indicator */}
          <div className="register-availability" aria-live="polite">
            <p className="register-availability-text">
              {isSoldOut
                ? 'SOLD OUT FOR THIS SESSION'
                : `${availableSeats} OF ${TOTAL_SEATS_PER_SESSION} SEATS AVAILABLE`}
            </p>
            <div className="register-availability-bar" aria-hidden="true">
              <div
                className="register-availability-fill"
                style={{
                  width: `${(bookedCount / TOTAL_SEATS_PER_SESSION) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* 3 Stacked Full-Width Sharp Controls (Matching Gift Card Button Style) */}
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
                disabled={Boolean(submittedRef)}
              >
                {event.sessions.map((session) => {
                  const left = Math.max(
                    0,
                    TOTAL_SEATS_PER_SESSION - (bookedBySession[session] ?? 0),
                  )
                  return (
                    <option key={session} value={session}>
                      {session} ({left} left)
                    </option>
                  )
                })}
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
                  ? '0 SEATS'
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
                {isSoldOut ? 'SOLD OUT' : 'REGISTER NOW'}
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

              <div className="register-form-actions">
                <button type="submit" className="giftcard-add-btn">
                  ADD · {formatPrice(totalAmount)}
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
              </p>
              <p className="register-confirmation-text">
                Thank you, {attendeeName}. We have reserved {lastBookedSeats}{' '}
                {lastBookedSeats === 1 ? 'seat' : 'seats'} for{' '}
                <strong>{selectedSession}</strong>. Confirmation details will be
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

          {/* Structured Session Metadata */}
          <dl className="register-meta-list">
            <div className="register-meta-row">
              <dt>Session:</dt>
              <dd>{selectedSession}</dd>
            </div>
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

          {/* Editorial Description Paragraphs */}
          <div className="register-description">
            {event.description.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
