import { useState, type FormEvent, type MouseEvent as ReactMouseEvent } from 'react'
import { getUpcomingEventBySlug } from '../data/events'
import { useScrollReveal } from '../hooks/useScrollReveal'

interface EventRegisterPageProps {
  slug: string
  onNavigate: (path: string) => void
}

function formatInr(amount: number) {
  return `₹ ${amount.toLocaleString('en-IN')} INR`
}

export function EventRegisterPage({ slug, onNavigate }: EventRegisterPageProps) {
  const event = getUpcomingEventBySlug(slug)
  const pageRef = useScrollReveal<HTMLElement>()

  const [selectedSession, setSelectedSession] = useState(event.sessions[0])
  const [seats, setSeats] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [attendeeName, setAttendeeName] = useState('')
  const [attendeeEmail, setAttendeeEmail] = useState('')
  const [attendeePhone, setAttendeePhone] = useState('')
  const [garmentNote, setGarmentNote] = useState('')
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)

  const totalAmount = event.priceInr * seats

  const handleBackClick = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    onNavigate('/events')
  }

  const handleConfirm = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const code = `LV-${Math.floor(100000 + Math.random() * 900000)}`
    setSubmittedRef(code)
  }

  return (
    <main className="register-page" ref={pageRef}>
      <div className="register-breadcrumb-bar" data-reveal>
        <a
          href="/events"
          className="register-back-link"
          onClick={handleBackClick}
        >
          ← BACK TO EVENT CALENDAR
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
              <p className="register-price">{formatInr(totalAmount)}</p>
              <p className="register-tax-note">{event.taxNote}</p>
            </div>
          </header>

          {/* 3 Stacked Full-Width Sharp Controls (Nila Jaipur Inspired) */}
          <div className="register-controls">
            <div className="register-select-wrap">
              <label htmlFor="session-select" className="sr-only">
                Select workshop session
              </label>
              <select
                id="session-select"
                className="register-select"
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                disabled={Boolean(submittedRef)}
              >
                {event.sessions.map((session) => (
                  <option key={session} value={session}>
                    {session}
                  </option>
                ))}
              </select>
              <svg
                className="register-select-chevron"
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2.5 4.5L6 8L9.5 4.5"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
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
                disabled={seats <= 1 || Boolean(submittedRef)}
                onClick={() => setSeats((prev) => Math.max(1, prev - 1))}
              >
                −
              </button>
              <span className="register-stepper-value">
                {seats} {seats === 1 ? 'SEAT' : 'SEATS'}
              </span>
              <button
                type="button"
                className="register-stepper-btn"
                aria-label="Increase seats"
                disabled={seats >= 6 || Boolean(submittedRef)}
                onClick={() => setSeats((prev) => Math.min(6, prev + 1))}
              >
                +
              </button>
            </div>

            {!showForm && !submittedRef && (
              <button
                type="button"
                className="register-primary-btn"
                onClick={() => setShowForm(true)}
              >
                REGISTER NOW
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
                <button type="submit" className="register-primary-btn">
                  CONFIRM REGISTRATION · {formatInr(totalAmount)}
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
                Thank you, {attendeeName}. We have reserved {seats}{' '}
                {seats === 1 ? 'seat' : 'seats'} for{' '}
                <strong>{selectedSession}</strong>. Confirmation details will be
                sent to {attendeeEmail}.
              </p>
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
